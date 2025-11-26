"""Parser for PDF/DOCX resume files."""

from __future__ import annotations

import io
import re
from pathlib import Path
from typing import Dict, List, Tuple

from fastapi import HTTPException, UploadFile

from apps.api.services.normalize import split_bullets

SECTION_HEADERS = {"summary", "experience", "projects", "education", "skills"}


def _extract_docx_text(blob: bytes) -> Tuple[str, bool]:
    try:
        from docx import Document  # type: ignore
    except ImportError:
        return "", False

    try:
        document = Document(io.BytesIO(blob))
    except Exception:
        return "", False

    text = "\n".join(paragraph.text for paragraph in document.paragraphs)
    return text, bool(text.strip())


def _extract_pdf_text(blob: bytes) -> Tuple[str, bool]:
    if blob.lstrip().startswith(b"%PDF"):
        try:
            from pdfminer.high_level import extract_text  # type: ignore
        except ImportError:
            return "", False
        try:
            text = extract_text(io.BytesIO(blob))
        except Exception:
            return "", False
        return text, bool(text.strip())
    text = blob.decode("utf-8", errors="ignore")
    return text, bool(text.strip())


def _parse_header_section(lines: List[str]) -> Dict[str, object]:
    basics: Dict[str, object] = {
        "name": "",
        "title": "",
        "email": "",
        "phone": "",
        "location": "",
        "links": [],
    }
    non_empty = [line for line in lines if line.strip()]
    if non_empty:
        basics["name"] = non_empty[0].strip()
    if len(non_empty) > 1:
        basics["title"] = non_empty[1].strip()
    for line in non_empty[2:]:
        lowered = line.lower()
        if "email" in lowered:
            match = re.search(r"([\w\.-]+@[\w\.-]+)", line)
            if match:
                basics["email"] = match.group(1)
        elif "phone" in lowered:
            digits = re.sub(r"[^\d+]", "", line)
            if digits:
                basics["phone"] = digits
        elif "location" in lowered:
            basics["location"] = line.split(":", 1)[-1].strip()
        elif "linkedin" in lowered or "github" in lowered:
            parts = line.split(":", 1)
            if len(parts) == 2:
                basics_links = basics.setdefault("links", [])
                if isinstance(basics_links, list):
                    basics_links.append({"label": parts[0].strip(), "url": parts[1].strip()})
    return basics


def _chunk_sections(text: str) -> Dict[str, List[str]]:
    lines = [line.rstrip() for line in text.splitlines()]
    sections: Dict[str, List[str]] = {"header": []}
    current = "header"
    for line in lines:
        clean = line.strip()
        if not clean and current != "header":
            sections.setdefault(current, []).append("")
            continue
        normalized = clean.rstrip(":").lower()
        if normalized in SECTION_HEADERS:
            current = normalized
            sections.setdefault(current, [])
            continue
        sections.setdefault(current, []).append(clean)
    return sections


def _parse_experience(lines: List[str]) -> List[dict]:
    items: List[dict] = []
    buffer: List[str] = []
    for line in lines + [""]:
        if not line.strip():
            if buffer:
                items.append(_parse_experience_block(buffer))
                buffer = []
            continue
        buffer.append(line)
    return items


def _parse_experience_block(lines: List[str]) -> dict:
    header = lines[0] if lines else ""
    company = role = ""
    start = end = None
    match = re.split(r"\s*\|\s*", header)
    if match:
        company = match[0].strip()
        if len(match) > 1:
            role = match[1].strip()
        if len(match) > 2:
            dates = match[2]
            date_parts = re.split(r"\s*-\s*", dates)
            if date_parts:
                start = date_parts[0]
            if len(date_parts) > 1:
                end = date_parts[1]
    bullets: List[str] = []
    tech: List[str] = []
    for line in lines[1:]:
        lowered = line.lower()
        if lowered.startswith("tech"):
            tech = [part.strip() for part in line.split(":", 1)[-1].split(",")]
        else:
            bullets.append(line)
    bullets_list = split_bullets("\n".join(bullets))
    return {
        "company": company,
        "role": role,
        "start": start,
        "end": end,
        "bullets": bullets_list,
        "tech": tech,
    }


def _parse_projects(lines: List[str]) -> List[dict]:
    if not lines:
        return []
    items: List[dict] = []
    buffer: List[str] = []
    for line in lines + [""]:
        if not line.strip():
            if buffer:
                header = buffer[0]
                parts = re.split(r"\s*\|\s*", header)
                name = parts[0].strip() if parts else header.strip()
                url = parts[1].strip() if len(parts) > 1 else ""
                bullets = split_bullets("\n".join(buffer[1:]))
                items.append({"name": name, "url": url, "bullets": bullets, "tech": []})
                buffer = []
            continue
        buffer.append(line)
    return items


def _parse_education(lines: List[str]) -> List[dict]:
    items: List[dict] = []
    for line in lines:
        if not line.strip():
            continue
        parts = re.split(r"\s*\|\s*", line)
        school = parts[0].strip()
        degree = parts[1].strip() if len(parts) > 1 else ""
        start = end = None
        if len(parts) > 2:
            dates = re.split(r"\s*-\s*", parts[2])
            if dates:
                start = dates[0]
            if len(dates) > 1:
                end = dates[1]
        items.append({"school": school, "degree": degree, "start": start, "end": end})
    return items


def _parse_skills(lines: List[str]) -> List[str]:
    if not lines:
        return []
    if len(lines) == 1 and ":" in lines[0]:
        return [part.strip() for part in lines[0].split(":", 1)[-1].split(",")]
    results: List[str] = []
    for line in lines:
        if line.startswith("-"):
            results.append(line.lstrip("- ").strip())
        else:
            results.extend([part.strip() for part in line.split(",")])
    return results


async def parse_resume_file(upload: UploadFile) -> Tuple[dict, Dict[str, bool]]:
    """Parse a PDF or DOCX resume and return a raw payload plus quality flags."""
    blob = await upload.read()
    if not blob:
        raise HTTPException(status_code=400, detail="Empty file.")

    extension = Path(upload.filename or "").suffix.lower()
    if extension not in {".pdf", ".docx"}:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX files are supported.")

    if extension == ".docx":
        text, extracted = _extract_docx_text(blob)
    else:
        text, extracted = _extract_pdf_text(blob)

    text_extracted = extracted and bool(text.strip())
    if not text_extracted:
        quality = {"textExtracted": False, "ocrUsed": False}
        return {}, quality

    sections = _chunk_sections(text)
    basics = _parse_header_section(sections.get("header", []))
    summary = "\n".join(sections.get("summary", [])).strip()
    if not summary:
        header_lines = [line.strip() for line in sections.get("header", []) if line.strip()]
        summary = " ".join(header_lines[2:5]).strip()
    experience = _parse_experience(sections.get("experience", []))
    projects = _parse_projects(sections.get("projects", []))
    education = _parse_education(sections.get("education", []))
    skills = _parse_skills(sections.get("skills", []))

    raw = {
        "basics": basics,
        "summary": summary,
        "experience": experience,
        "projects": projects,
        "education": education,
        "skills": skills,
    }
    quality = {"textExtracted": True, "ocrUsed": False}
    return raw, quality
