"""Utility helpers to normalize parsed resume data into ResumeSchema."""

from __future__ import annotations

import re
from typing import Any, Iterable, List, Optional

from apps.api.models import ResumeSchema

_MONTH_MAP = {
    "january": 1,
    "february": 2,
    "march": 3,
    "april": 4,
    "may": 5,
    "june": 6,
    "july": 7,
    "august": 8,
    "september": 9,
    "october": 10,
    "november": 11,
    "december": 12,
}


def _to_str(value: Any) -> str:
    if isinstance(value, str):
        return value.strip()
    if isinstance(value, (int, float)):
        number = int(value) if isinstance(value, (int,)) or (isinstance(value, float) and value.is_integer()) else value
        return str(number).strip()
    if isinstance(value, dict):
        for key in ("url", "href", "link"):
            candidate = value.get(key)
            if isinstance(candidate, str):
                return candidate.strip()
        if "label" in value and isinstance(value.get("url"), str):
            return value["url"].strip()
    return ""


def _list_of_str(xs: Iterable[Any] | None) -> List[str]:
    if not xs:
        iterable: Iterable[Any] = []
    elif isinstance(xs, (str, bytes)):
        iterable = [xs]
    else:
        iterable = xs
    return [s for s in (_to_str(item) for item in iterable) if s]


def _dedupe_strings(items: Iterable[Any] | None) -> List[str]:
    seen = set()
    result: List[str] = []
    for value in _list_of_str(items):
        key = value.lower()
        if key in seen:
            continue
        seen.add(key)
        result.append(value)
    return result


def split_bullets(value: Optional[str]) -> List[str]:
    """Split bullet-like blocks into individual bullet strings."""
    if not value:
        return []
    cleaned = value.replace("\r\n", "\n").replace("\r", "\n")
    parts: List[str] = []
    for raw_line in cleaned.split("\n"):
        line = raw_line.strip()
        line = re.sub(r"^[\-\u2022•*·–—]+\s*", "", line)
        if line:
            parts.append(line)
    return _dedupe_strings(parts)


def normalize_date(value: Any | None) -> Optional[str]:
    """Convert fuzzy date strings into ISO-like formats."""
    if value is None:
        return None
    if isinstance(value, dict):
        year = value.get("year") or value.get("Year")
        month = value.get("month") or value.get("Month")
        if year and month:
            return normalize_date(f"{year}-{month:02d}" if isinstance(month, int) else f"{year}-{month}")
        if year:
            return normalize_date(year)
        for side in ("start", "Start", "end", "End"):
            nested = value.get(side)
            normalized = normalize_date(nested)
            if normalized:
                return normalized
        return None
    if isinstance(value, (int, float)):
        integer = int(value)
        if integer <= 0:
            return None
        value_str = str(integer)
    else:
        value_str = _to_str(value)
    if not value_str:
        return None
    lowered = value_str.lower()
    if lowered in {"present", "current", "now"}:
        return None
    if re.match(r"^\d{4}(-\d{2})?$", value_str):
        return value_str
    year_match = re.search(r"(19|20)\d{2}", value_str)
    if not year_match:
        return None
    year = year_match.group(0)
    for name, index in _MONTH_MAP.items():
        if name in lowered or name[:3] in lowered:
            return f"{year}-{index:02d}"
    return year


_VI_CHARACTERS = set(
    "ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩị"
    "óòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ"
)


def _detect_locale(payload: dict, fallback: str = "en") -> str:
    fallback = fallback if fallback in {"en", "vi"} else "en"
    text_parts: List[str] = []
    basics = payload.get("basics", {})
    text_parts.extend(
        basics.get(field, "")
        for field in ("name", "title", "email", "phone", "location")
    )
    for link in basics.get("links", []):
        if isinstance(link, str):
            text_parts.append(link)
        elif isinstance(link, dict):
            text_parts.extend([link.get("label", ""), link.get("url", "")])
    text_parts.append(payload.get("summary", ""))
    for section in payload.get("experience", []):
        text_parts.extend(
            [
                section.get("company", ""),
                section.get("role", ""),
                section.get("start") or "",
                section.get("end") or "",
            ]
        )
        text_parts.extend(section.get("bullets", []))
        text_parts.extend(section.get("tech", []))
    for project in payload.get("projects", []):
        text_parts.append(project.get("name", ""))
        text_parts.append(project.get("impact", ""))
        text_parts.extend(project.get("bullets", []))
        text_parts.extend(project.get("tech", []))
    for edu in payload.get("education", []):
        text_parts.extend([edu.get("school", ""), edu.get("degree", "")])
    text_parts.extend(payload.get("skills", []))

    combined = " ".join(filter(None, text_parts)).lower()
    if any(char in combined for char in _VI_CHARACTERS):
        return "vi"
    return fallback


def _fallback_summary(
    raw: dict,
    basics: dict,
    experience_items: List[dict],
    project_items: List[dict],
) -> str:
    candidates = [
        raw.get("summary"),
        basics.get("summary"),
        basics.get("headline"),
        raw.get("headline"),
        raw.get("about"),
    ]
    for candidate in candidates:
        text = _to_str(candidate)
        if text:
            return text
    for exp in experience_items:
        bullets = exp.get("bullets") or []
        if bullets:
            return bullets[0]
    for project in project_items:
        if project.get("impact"):
            return project["impact"]
        bullets = project.get("bullets") or []
        if bullets:
            return bullets[0]
    return ""


def _enrich_skills(
    explicit_skills: List[str],
    experience_items: List[dict],
    project_items: List[dict],
) -> List[str]:
    if explicit_skills:
        return explicit_skills
    derived: List[str] = []
    for exp in experience_items:
        derived.extend(exp.get("tech", []))
    for project in project_items:
        derived.extend(project.get("tech", []))
    return _dedupe_strings(derived)


def normalize_resume(raw: dict, locale: str = "en") -> ResumeSchema:
    """Normalize a loosely structured resume payload into ResumeSchema."""
    basics_raw = raw.get("basics", {}) or {}
    experience_items = []
    for item in raw.get("experience", []) or []:
        entry = item or {}
        bullets_source = entry.get("bullets")
        if isinstance(bullets_source, str):
            bullets = split_bullets(bullets_source)
        else:
            bullets = _dedupe_strings(bullets_source)
        if not bullets:
            fallback = split_bullets(_to_str(entry.get("description")))
            if fallback:
                bullets = fallback
        tech = _dedupe_strings(entry.get("tech"))
        experience_items.append(
            {
                "company": _to_str(entry.get("company") or entry.get("employer") or entry.get("organization")),
                "role": _to_str(entry.get("role") or entry.get("title") or entry.get("position")),
                "start": normalize_date(entry.get("start")),
                "end": normalize_date(entry.get("end")),
                "bullets": bullets,
                "tech": tech,
            }
        )

    project_items = []
    for item in raw.get("projects", []) or []:
        entry = item or {}
        bullets_source = entry.get("bullets")
        if isinstance(bullets_source, str):
            bullets = split_bullets(bullets_source)
        else:
            bullets = _dedupe_strings(bullets_source)
        if not bullets:
            bullets = split_bullets(_to_str(entry.get("description")))
        project_items.append(
            {
                "name": _to_str(entry.get("name") or entry.get("title")),
                "url": _to_str(entry.get("url")),
                "bullets": bullets,
                "tech": _dedupe_strings(entry.get("tech")),
                "impact": _to_str(entry.get("impact") or entry.get("description")),
            }
        )

    education_items = []
    for item in raw.get("education", []) or []:
        entry = item or {}
        education_items.append(
            {
                "school": _to_str(entry.get("school")),
                "degree": _to_str(entry.get("degree")),
                "start": normalize_date(entry.get("start")),
                "end": normalize_date(entry.get("end")),
            }
        )

    basics_links = _dedupe_strings(basics_raw.get("links"))
    explicit_skills = _dedupe_strings(raw.get("skills"))
    enriched_skills = _enrich_skills(explicit_skills, experience_items, project_items)
    summary_value = _fallback_summary(raw, basics_raw, experience_items, project_items)

    normalized = {
        "basics": {
            "name": _to_str(basics_raw.get("name")),
            "title": _to_str(basics_raw.get("title")),
            "email": _to_str(basics_raw.get("email")),
            "phone": _to_str(basics_raw.get("phone")),
            "location": _to_str(basics_raw.get("location")),
            "links": basics_links,
        },
        "summary": summary_value,
        "experience": experience_items,
        "projects": project_items,
        "education": education_items,
        "skills": enriched_skills,
    }
    normalized["locale"] = _detect_locale(normalized, (locale or "en").lower())
    return ResumeSchema(**normalized)
