from __future__ import annotations
import os
from typing import Dict, List

from ...models.ai import ResumeScoreRequest, ResumeScoreResponse, RubricItem, Suggestion


DEFAULT_LOCALE = "en"
STUB_SCORE = 70


ROLE_KEYWORDS: Dict[str, List[str]] = {
    "software": ["algorithms", "apis", "python", "testing", "cloud"],
    "data": ["sql", "python", "dashboards", "etl", "statistics"],
    "product": ["roadmap", "user research", "experiments", "kpi", "stakeholder"],
    "design": ["ui", "ux", "wireframes", "accessibility", "prototype"],
}


def has_api_key() -> bool:
    key = os.getenv("OPENAI_API_KEY", "")
    return bool(key and key.strip())


def score_resume(payload: ResumeScoreRequest) -> ResumeScoreResponse:
    locale = payload.locale or payload.resume.locale or DEFAULT_LOCALE
    if not has_api_key():
        return _stub_response(locale)

    return _heuristic_response(payload, locale)


def _stub_response(locale: str) -> ResumeScoreResponse:
    comments = {
        "en": [
            "Show clear impact with metrics in each experience bullet.",
            "Highlight 2-3 tools that match the target role.",
        ],
        "vi": [
            "Bổ sung số liệu cụ thể cho mỗi bullet để làm rõ tác động.",
            "Nhấn mạnh 2-3 công cụ phù hợp với vị trí mục tiêu.",
        ],
    }
    rubric_comments = {
        "en": {
            "impact": "Add quantifiable outcomes to showcase results.",
            "clarity": "Tighten bullet phrasing for faster scanning.",
            "keywords": "Match top keywords from the job description.",
            "format": "Ensure consistent tense and punctuation.",
            "quantification": "Use numbers or ranges to prove scale.",
        },
        "vi": {
            "impact": "Bổ sung số đo cụ thể để thể hiện tác động.",
            "clarity": "Rút gọn câu để nhà tuyển dụng đọc nhanh.",
            "keywords": "Đối chiếu từ khóa chính của JD.",
            "format": "Giữ định dạng thống nhất, tránh lỗi chính tả.",
            "quantification": "Thêm số liệu % hoặc giá trị tuyệt đối.",
        },
    }

    selected_comments = rubric_comments.get(locale, rubric_comments["en"])
    suggestions_text = comments.get(locale, comments["en"])

    rubric = [
        RubricItem(criterion="impact", score=14, comment=selected_comments["impact"]),
        RubricItem(criterion="clarity", score=14, comment=selected_comments["clarity"]),
        RubricItem(criterion="keywords", score=14, comment=selected_comments["keywords"]),
        RubricItem(criterion="format", score=14, comment=selected_comments["format"]),
        RubricItem(
            criterion="quantification",
            score=14,
            comment=selected_comments["quantification"],
        ),
    ]

    suggestions = [
        Suggestion(field="experience", message=suggestions_text[0]),
        Suggestion(field="skills", message=suggestions_text[1]),
    ]

    return ResumeScoreResponse(
        score=STUB_SCORE,
        rubric=rubric,
        missingKeywords=[],
        suggestions=suggestions,
    )


def _heuristic_response(payload: ResumeScoreRequest, locale: str) -> ResumeScoreResponse:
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

    rubric = [
        RubricItem(criterion="impact", score=impact_score, comment=_comment("impact", locale)),
        RubricItem(criterion="clarity", score=clarity_score, comment=_comment("clarity", locale)),
        RubricItem(criterion="keywords", score=keywords_score, comment=_comment("keywords", locale)),
        RubricItem(criterion="format", score=format_score, comment=_comment("format", locale)),
        RubricItem(criterion="quantification", score=quant_score, comment=_comment("quantification", locale)),
    ]

    total_score = min(100, sum(item.score for item in rubric))

    suggestions = _build_suggestions(locale, resume.summary, missing_keywords, quant_score < 16)

    return ResumeScoreResponse(
        score=total_score,
        rubric=rubric,
        missingKeywords=missing_keywords,
        suggestions=suggestions,
    )


def _has_metric(text: str) -> int:
    keywords = ["%", "percent", "customers", "users", "revenue", "increase", "decrease"]
    lowered = text.lower()
    return int(any(token in lowered for token in keywords))


def _keyword_analysis(target_role: str, skills: List[str]) -> tuple[int, List[str]]:
    lowered_role = target_role.lower()
    expected = []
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
            "format": "Giữ thì quá khứ/hiện tại đồng nhất, tránh lặp.",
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
    return suggestions[:3]
