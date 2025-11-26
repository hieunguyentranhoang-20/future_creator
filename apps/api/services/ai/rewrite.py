"""LLM helper for rewriting resume sections."""

from __future__ import annotations

import json
import logging
import os
import re
import textwrap
from functools import lru_cache
from typing import List

try:
    from openai import OpenAI, OpenAIError
except ModuleNotFoundError:  # pragma: no cover - optional dependency
    OpenAI = None  # type: ignore

    class OpenAIError(RuntimeError):  # type: ignore
        pass

from pydantic import ValidationError

from ...models.ai import RewriteAlternative, RewriteRequest, RewriteResponse
from .exceptions import LLMUnavailableError
from .utils import AISettings, get_ai_settings, has_llm_api_key, redact_pii, slugify_token

logger = logging.getLogger(__name__)


def rewrite_section(
    request: RewriteRequest, settings: AISettings | None = None
) -> RewriteResponse:
    """Return improved alternatives for a resume section."""

    settings = settings or get_ai_settings()

    if not has_llm_api_key():
        return _fallback_rewrite(request)

    messages = _rewrite_messages(request)
    try:
        raw = _complete_json(messages, settings)
        return RewriteResponse.model_validate_json(raw)
    except ValidationError:
        raise
    except (OpenAIError, RuntimeError) as exc:  # pragma: no cover - network path
        logger.warning("Rewrite fallback triggered: %s", exc)
        return _fallback_rewrite(request)


def _rewrite_messages(request: RewriteRequest) -> list[dict[str, str]]:
    schema_hint = json.dumps(
        {
            "alternatives": [
                {
                    "id": "string identifier",
                    "label": "short descriptive title",
                    "text": "rewritten section text",
                    "rationale": "why this rewrite works",
                }
            ]
        },
        indent=2,
    )
    section_label = request.section.capitalize()
    system = (
        "You are a resume rewriting assistant. Improve clarity, impact, and keyword coverage "
        "without inventing new employers, titles, or metrics. Respect the requested locale "
        "(English vs Vietnamese) and keep factual details intact."
    )
    instructions = [
        f"Section type: {section_label}",
        f"Target role: {redact_pii(request.target_role or 'Not specified')}",
        f"Locale: {request.locale or 'en'}",
        f"Current text:\n{request.text.strip()}",
        "Rewrite expectations:",
        "- Preserve real companies, roles, and dates.",
        "- Improve verbs, add quantifiable framing where implied.",
        "- Align phrasing with the stated target role.",
        "- For skills, keep the same skill set but group/order for readability.",
        "Respond ONLY with JSON shaped like:",
        schema_hint,
    ]
    return [
        {"role": "system", "content": system},
        {"role": "user", "content": "\n".join(instructions)},
    ]


def _fallback_rewrite(request: RewriteRequest) -> RewriteResponse:
    """Simple deterministic rewrite for offline/test scenarios."""

    base_text = request.text.strip() or "Content not provided."
    target = request.target_role or "the target role"
    locale = request.locale or "en"
    clean_text = " ".join(base_text.split())

    alternatives: List[RewriteAlternative] = []

    def add_alternative(label: str, text: str, rationale: str) -> None:
        alt_id = f"{slugify_token(label, request.section)}-{len(alternatives)+1}"
        alternatives.append(
            RewriteAlternative(id=alt_id, label=label, text=text.strip(), rationale=rationale)
        )

    if request.section == "skills":
        skills = [s.strip() for s in re.split(r"[,\n;/]+", clean_text) if s.strip()]
        unique_skills = []
        seen = set()
        for skill in skills:
            key = skill.lower()
            if key not in seen:
                unique_skills.append(skill.title())
                seen.add(key)
        grouped = ", ".join(unique_skills)
        add_alternative(
            "Skills · grouped",
            grouped,
            "Grouped duplicate skills and normalized casing.",
        )
        add_alternative(
            "Skills · priority first",
            ", ".join(sorted(unique_skills, key=str.lower)),
            "Resorted alphabetically for quick scanning.",
        )
    else:
        concise = clean_text
        if locale == "en":
            if not concise.endswith("."):
                concise += "."
            concise = concise.replace(" I ", " ").replace(" my ", " ")
            concise = concise.split(". ")[0].strip()
            concise = f"{concise} Driving outcomes as {target}."
        add_alternative(
            "Concise + role-aligned",
            concise,
            "Tightened phrasing and tied impact to the goal.",
        )

        if locale == "vi":
            emphasis = f"Tập trung {target}: {clean_text}"
        else:
            emphasis = f"Focused on {target}: {clean_text}"
        bullets = textwrap.fill(emphasis, width=88)
        add_alternative(
            "Impact-focused",
            bullets,
            "Re-emphasized impact while keeping original facts.",
        )

    if len(alternatives) == 1:
        add_alternative(
            "Original reference",
            clean_text,
            "Provided raw text so the editor can compare.",
        )

    return RewriteResponse(alternatives=alternatives[:3])


@lru_cache(maxsize=1)
def _client() -> OpenAI:
    if OpenAI is None:
        raise LLMUnavailableError("openai package is not installed")
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise LLMUnavailableError("OPENAI_API_KEY is not configured")
    return OpenAI(api_key=api_key)


def _complete_json(messages: list[dict[str, str]], settings: AISettings) -> str:
    response = _client().chat.completions.create(
        model=settings.model,
        temperature=settings.temperature,
        response_format={"type": "json_object"},
        messages=messages,
    )
    content = response.choices[0].message.content
    if not content:
        raise RuntimeError("Empty completion from LLM")
    return content
