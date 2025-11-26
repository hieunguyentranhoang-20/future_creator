from __future__ import annotations

import os
import re
import unicodedata
from dataclasses import dataclass
from typing import Iterable

from ...models.resume import ResumeSchema

EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PHONE_RE = re.compile(r"\+?\d[\d\s\-().]{7,}\d")


@dataclass(frozen=True)
class AISettings:
    """Runtime knobs shared across AI helpers."""

    model: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
    temperature: float = float(os.getenv("OPENAI_TEMPERATURE", "0.1") or 0.1)
    max_retries: int = int(os.getenv("OPENAI_MAX_RETRIES", "1") or 1)


def get_ai_settings() -> AISettings:
    return AISettings()


def has_llm_api_key() -> bool:
    """Whether an OpenAI-style API key is available."""

    return bool(os.getenv("OPENAI_API_KEY", "").strip())


def redact_pii(value: str) -> str:
    """Replace obvious email / phone patterns with redacted placeholders."""

    redacted = EMAIL_RE.sub("[redacted-email]", value or "")
    redacted = PHONE_RE.sub("[redacted-phone]", redacted)
    return redacted


def redact_collection(items: Iterable[str]) -> list[str]:
    return [redact_pii(item) for item in items if item]


def resume_context(resume: ResumeSchema, max_experience: int = 4) -> str:
    """Render a condensed, PII-safe summary string for prompts."""

    basics = resume.basics
    lines = [
        f"Title: {redact_pii(basics.title)}",
        f"Summary: {redact_pii(resume.summary or 'N/A')}",
    ]

    if resume.experience:
        lines.append("Experience:")
        for item in resume.experience[:max_experience]:
            bullets = "; ".join(redact_collection(item.bullets[:3])) or "No bullets"
            lines.append(
                f"- {redact_pii(item.role)} @ {redact_pii(item.company)} "
                f"({item.start or '??'} - {item.end or 'present'}): {bullets}"
            )

    if resume.projects:
        lines.append("Projects:")
        for proj in resume.projects[:3]:
            bullets = "; ".join(redact_collection(proj.bullets[:2])) or "No bullets"
            lines.append(f"- {redact_pii(proj.name)}: {bullets}")

    if resume.skills:
        lines.append(f"Skills: {', '.join(redact_collection(resume.skills[:20]))}")

    return "\n".join(lines)


def resume_highlights(resume: ResumeSchema) -> str:
    """Return a single-line highlight summary used in prompts."""

    parts = []
    if resume.summary:
        parts.append(redact_pii(resume.summary.strip()))
    if resume.experience:
        parts.append(
            f"{len(resume.experience)} roles incl. {redact_pii(resume.experience[0].role)}"
        )
    if resume.skills:
        parts.append(f"Top skills: {', '.join(redact_collection(resume.skills[:8]))}")
    return " | ".join(parts) or "No highlights provided."


def slugify_token(value: str, default: str) -> str:
    """Convert arbitrary text into a predictable identifier."""

    normalized = (
        unicodedata.normalize("NFKD", value or "")
        .encode("ascii", "ignore")
        .decode("ascii")
        .lower()
    )
    cleaned = re.sub(r"[^a-z0-9]+", "-", normalized).strip("-")
    return cleaned or default
