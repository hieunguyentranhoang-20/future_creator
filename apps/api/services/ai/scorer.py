"""Resume scoring helper with LLM + heuristic fallback."""

from __future__ import annotations

import json
import logging
import os
from functools import lru_cache
from typing import Dict, List, Tuple

try:
    from openai import OpenAI, OpenAIError
except ImportError:  # pragma: no cover - optional dependency
    OpenAI = None  # type: ignore

from pydantic import ValidationError

from apps.api.models import RubricItem, ScoreRequest, ScoreResponse, Suggestion

from .exceptions import LLMUnavailableError
from .utils import redact_pii, resume_context

logger = logging.getLogger(__name__)

DEFAULT_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
DEFAULT_TEMPERATURE = float(os.getenv("OPENAI_TEMPERATURE", "0.1"))

ROLE_KEYWORDS: Dict[str, List[str]] = {
    "software": ["algorithms", "apis", "python", "testing", "cloud"],
    "data": ["sql", "python", "dashboards", "etl", "statistics"],
    "product": ["roadmap", "user research", "experiments", "kpi", "stakeholder"],
    "design": ["ui", "ux", "wireframes", "accessibility", "prototype"],
}


def score_resume(payload: ScoreRequest) -> ScoreResponse:
    """Return a rubric-aligned resume score response."""

    if not _has_api_key():
        raise LLMUnavailableError("OPENAI_API_KEY is not configured")

    messages = _score_messages(payload)
    try:
        raw = _complete_json(messages)
        return ScoreResponse.model_validate_json(raw)
    except ValidationError:
        raise
    except (OpenAIError, RuntimeError) as exc:  # pragma: no cover - network failures
        logger.warning("Score fallback triggered: %s", exc)
        return _fallback_response(payload)


def _score_messages(payload: ScoreRequest) -> list[dict[str, str]]:
    schema_hint = json.dumps(
        {
            "score": "integer 0-100, sum of rubric scores",
            "rubric": [
                {
                    "criterion": "impact|clarity|keywords|format|quantification",
                    "score": "0-20",
                    "max": 20,
                    "comment": "actionable feedback",
                }
            ],
            "missingKeywords": ["string keyword"],
            "suggestions": [
                {"field": "summary|experience|projects|skills|education|formatting|overall", "message": "string"}
            ],
        },
        indent=2,
    )
    system = (
        "You are an exacting resume reviewer. Score resumes with a rubric covering impact, clarity, keywords, "
        "quantification, and format. Respond ONLY with JSON matching the provided schema. Do not include extra prose."
    )
    user = "\n".join(
        [
            f"Target role: {payload.target_role}",
            f"Locale: {payload.locale or payload.resume.locale}",
            "Resume (PII redacted):",
            resume_context(payload.resume),
            "Schema (use these exact keys):",
            schema_hint,
        ]
    )
    return [
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ]


def _has_api_key() -> bool:
    return OpenAI is not None and bool(os.getenv("OPENAI_API_KEY", "").strip())


@lru_cache(maxsize=1)
def _client() -> OpenAI:
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key or OpenAI is None:
        raise LLMUnavailableError("OPENAI_API_KEY is not configured")
    return OpenAI(api_key=api_key)


def _complete_json(messages: list[dict[str, str]]) -> str:
    response = _client().chat.completions.create(
        model=DEFAULT_MODEL,
        temperature=DEFAULT_TEMPERATURE,
        response_format={"type": "json_object"},
        messages=messages,
    )
    content = response.choices[0].message.content
    if not content:
        raise RuntimeError("Empty completion from score model")
    return content


def _fallback_response(payload: ScoreRequest) -> ScoreResponse:
    resume = payload.resume
    experience_count = len(resume.experience)
    bullet_count = sum(len(item.bullets) for item in resume.experience)
    project_count = len(resume.projects)
    skill_count = len(resume.skills)

    impact_score = min(20, 8 + experience_count * 2 + project_count * 2)
    clarity_score = min(20, 10 + min(bullet_count, 5))
    quant_score = min(20, 6 + sum(_has_metric(bullet) for item in resume.experience for bullet in item.bullets))
    format_score = min(20, 12 + (4 if resume.summary.strip() else 0) + (2 if skill_count >= 10 else 0))
    keywords_score, missing_keywords = _keyword_analysis(payload.target_role, resume.skills)

    locale = payload.locale or payload.resume.locale or "en"
    rubric = [
        RubricItem(criterion="impact", score=impact_score, max=20, comment=_comment("impact", locale)),
        RubricItem(criterion="clarity", score=clarity_score, max=20, comment=_comment("clarity", locale)),
        RubricItem(criterion="keywords", score=keywords_score, max=20, comment=_comment("keywords", locale)),
        RubricItem(criterion="format", score=format_score, max=20, comment=_comment("format", locale)),
        RubricItem(criterion="quantification", score=quant_score, max=20, comment=_comment("quantification", locale)),
    ]
    total_score = min(100, sum(item.score for item in rubric))

    suggestions = _build_suggestions(locale, resume.summary, missing_keywords, quant_score < 16)

    return ScoreResponse(
        score=total_score,
        rubric=rubric,
        missing_keywords=missing_keywords[:5],
        suggestions=suggestions,
    )


def _has_metric(text: str) -> int:
    keywords = ["%", "percent", "customers", "users", "revenue", "increase", "decrease", "growth", "mrr"]
    lowered = text.lower()
    return int(any(token in lowered for token in keywords))


def _keyword_analysis(target_role: str, skills: List[str]) -> Tuple[int, List[str]]:
    lowered_role = target_role.lower()
    expected: list[str] = []
    for key, values in ROLE_KEYWORDS.items():
        if key in lowered_role:
            expected.extend(values)
    if not expected:
        expected = ["communication", "teamwork", "delivery"]
    normalized_skills = {skill.lower() for skill in skills}
    missing = [kw for kw in expected if kw not in normalized_skills]
    matched = len(expected) - len(missing)
    score = min(20, 8 + matched * 2)
    return score, missing[:5]


def _comment(criterion: str, locale: str) -> str:
    comments = {
        "en": {
            "impact": "Tie each bullet to a measurable outcome aligned with the goal.",
            "clarity": "Keep bullets action first, one idea per line.",
            "keywords": "Mirror the top skills for the role to pass ATS scans.",
            "format": "Keep tense consistent and remove filler words.",
            "quantification": "Support achievements with numbers, ranges, or ratios.",
        },
        "vi": {
            "impact": "Mỗi bullet nên gắn với một kết quả đo được theo mục tiêu.",
            "clarity": "Viết mở đầu bằng động từ, chỉ một ý mỗi dòng.",
            "keywords": "Đối chiếu kỹ năng chính với JD để qua ATS.",
            "format": "Giữ định dạng và dấu câu thống nhất.",
            "quantification": "Thêm số %, số lượng hoặc chỉ số minh chứng.",
        },
    }
    return comments.get(locale, comments["en"])[criterion]


def _build_suggestions(
    locale: str,
    summary_text: str,
    missing_keywords: List[str],
    needs_numbers: bool,
) -> List[Suggestion]:
    suggestions = []
    if not summary_text.strip():
        messages = {
            "en": "Add a short summary linking your experience to the goal role.",
            "vi": "Viết đoạn tóm tắt ngắn liên kết kinh nghiệm với mục tiêu.",
        }
        suggestions.append(Suggestion(field="summary", message=messages.get(locale, messages["en"])))
    if missing_keywords:
        messages = {
            "en": f"Blend these keywords into bullets where true: {', '.join(missing_keywords[:3])}.",
            "vi": f"Chèn các từ khóa này nếu phù hợp: {', '.join(missing_keywords[:3])}.",
        }
        suggestions.append(Suggestion(field="skills", message=messages.get(locale, messages["en"])))
    if needs_numbers:
        messages = {
            "en": "Quantify one bullet per role with concrete metrics.",
            "vi": "Thêm số liệu cụ thể cho mỗi vị trí nếu có thể.",
        }
        suggestions.append(Suggestion(field="experience", message=messages.get(locale, messages["en"])))
    if not suggestions:
        suggestions.append(Suggestion(field="overall", message="Fine-tune formatting and remove filler words."))
    return suggestions[:3]
