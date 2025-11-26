"""LinkedIn profile formatter."""

from __future__ import annotations

import json
import logging
import os
from functools import lru_cache

try:
    from openai import OpenAI, OpenAIError
except ModuleNotFoundError:  # pragma: no cover - optional dependency
    OpenAI = None  # type: ignore

    class OpenAIError(RuntimeError):  # type: ignore
        pass

from pydantic import ValidationError

from ...models.ai import LinkedInProfileRequest, LinkedInProfileResponse
from .exceptions import InvalidAIResponseError, LLMUnavailableError
from .utils import (
    AISettings,
    get_ai_settings,
    has_llm_api_key,
    redact_pii,
    resume_context,
)

logger = logging.getLogger(__name__)


def format_profile(
    request: LinkedInProfileRequest, settings: AISettings | None = None
) -> LinkedInProfileResponse:
    """Generate a bilingual LinkedIn profile summary."""

    settings = settings or get_ai_settings()

    if not has_llm_api_key():
        raise LLMUnavailableError("OPENAI_API_KEY is not configured")

    messages = _profile_messages(request)
    last_error: Exception | None = None
    attempts = max(1, settings.max_retries)
    for attempt in range(attempts):
        try:
            raw = _complete_json(messages, settings)
            return LinkedInProfileResponse.model_validate_json(raw)
        except ValidationError as exc:
            last_error = exc
            logger.warning("LinkedIn profile parse failed (attempt %s): %s", attempt + 1, exc)
            continue
        except (OpenAIError, RuntimeError) as exc:
            last_error = exc
            logger.error("LinkedIn profile generation failed: %s", exc)
            break

    raise LLMUnavailableError("LLM failed to produce LinkedIn profile") from last_error


def _profile_messages(request: LinkedInProfileRequest) -> list[dict[str, str]]:
    schema_hint = json.dumps(
        {
            "profile": {
                "headlineEn": {"text": "<120 char English headline"},
                "headlineVi": {"text": "<120 char Vietnamese headline"},
                "aboutEn": {"text": "2-3 short EN paragraphs"},
                "aboutVi": {"text": "2 short VI paragraphs"},
                "experienceEn": [
                    {
                        "title": "string",
                        "company": "string",
                        "location": "string",
                        "startDate": "YYYY-MM or null",
                        "endDate": "YYYY-MM or null",
                        "description": "3-6 bullet-style sentences",
                    }
                ],
                "experienceVi": [
                    {
                        "title": "string",
                        "company": "string",
                        "location": "string",
                        "startDate": "YYYY-MM or null",
                        "endDate": "YYYY-MM or null",
                        "description": "Vietnamese translation",
                    }
                ],
                "skillsEn": ["keyword"],
                "skillsVi": ["keyword"],
            }
        },
        indent=2,
    )
    resume = request.resume
    goal = request.target_role or resume.basics.title or "future opportunities"
    locale = request.locale or resume.locale or "en"
    system = (
        "You are a LinkedIn profile strategist. Draft bilingual content (English + Vietnamese) "
        "that is concise, authentic, and aligned with the user's goal. Do not invent employers, "
        "dates, or personally identifiable information beyond what is provided."
    )
    highlights = resume_context(resume)
    instructions = [
        f"Goal/target role: {redact_pii(goal)}",
        f"Primary locale preference: {locale}",
        "Resume (PII trimmed):",
        highlights,
        "Requirements:",
        "- Headlines <= 120 characters and role-aligned.",
        "- About sections should be 2 short paragraphs (<= 450 characters each).",
        "- Provide LinkedIn-style experience descriptions (3-6 bullets, action-first).",
        "- Skills arrays (10-20 items) start with the most relevant capabilities.",
        "- No mention of confidential client names beyond supplied data.",
        "Respond ONLY with JSON shaped like:",
        schema_hint,
    ]
    return [
        {"role": "system", "content": system},
        {"role": "user", "content": "\n".join(instructions)},
    ]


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
        raise RuntimeError("Empty completion from LinkedIn profile model")
    return content
