"""Parser for LinkedIn export files (ZIP, JSON, CSV)."""

from __future__ import annotations

import csv
import io
import json
from pathlib import Path
from typing import Any, Dict, List
from zipfile import ZipFile

from fastapi import HTTPException, UploadFile

from apps.api.services.normalize import split_bullets


def _extract_date(node: Any) -> str | None:
    if node is None:
        return None
    if isinstance(node, (int, float)):
        return str(int(node))
    if isinstance(node, str):
        return node
    if isinstance(node, dict):
        year = node.get("year") or node.get("Year")
        month = node.get("month") or node.get("Month")
        if year and month:
            return f"{int(year)}-{int(month):02d}"
        if year:
            return str(int(year))
        if "start" in node or "end" in node:
            return _extract_date(node.get("start") or node.get("end"))
    return None


def _parse_positions(data: List[dict]) -> List[dict]:
    experience: List[dict] = []
    for row in data:
        description = row.get("description") or row.get("Description") or ""
        bullets = (
            split_bullets(description)
            if isinstance(description, str)
            else list(description or [])
        )
        tech = row.get("skills") or row.get("Tech") or []
        if isinstance(tech, str):
            tech = [part.strip() for part in tech.split(",")]
        experience.append(
            {
                "company": row.get("companyName")
                or row.get("Company Name")
                or row.get("company", ""),
                "role": row.get("title") or row.get("Title") or row.get("role", ""),
                "start": _extract_date(
                    row.get("dateRange", {}).get("start")
                    if isinstance(row.get("dateRange"), dict)
                    else row.get("startDate") or row.get("Started On") or row.get("start")
                ),
                "end": _extract_date(
                    row.get("dateRange", {}).get("end")
                    if isinstance(row.get("dateRange"), dict)
                    else row.get("endDate") or row.get("Finished On") or row.get("end")
                ),
                "bullets": bullets,
                "tech": tech,
            }
        )
    return experience


def _extend_links(links: List[Any], value: Any) -> None:
    if not value:
        return
    if isinstance(value, list):
        for item in value:
            _extend_links(links, item)
        return
    if isinstance(value, dict) and any(
        key in value for key in ("values", "elements", "results")
    ):
        for key in ("values", "elements", "results"):
            nested = value.get(key)
            if nested:
                _extend_links(links, nested)
        return
    links.append(value)


def _parse_projects(data: List[dict]) -> List[dict]:
    projects: List[dict] = []
    for row in data:
        bullets_source = (
            row.get("bullets")
            or row.get("Highlights")
            or row.get("description")
            or row.get("Description")
            or ""
        )
        bullets = (
            split_bullets("\n".join(bullets_source))
            if isinstance(bullets_source, list)
            else split_bullets(bullets_source)
        )
        tech = row.get("tech") or row.get("Technologies") or row.get("skills") or []
        if isinstance(tech, str):
            tech = [part.strip() for part in tech.split(",") if part.strip()]
        impact = row.get("impact") or row.get("Result") or ""
        projects.append(
            {
                "name": row.get("name") or row.get("Title") or row.get("project", ""),
                "url": row.get("url") or row.get("link") or row.get("Project Url", ""),
                "bullets": bullets,
                "tech": tech or [],
                "impact": impact,
            }
        )
    return projects


def _parse_education(data: List[dict]) -> List[dict]:
    education: List[dict] = []
    for row in data:
        start = row.get("startDate") or row.get("start") or row.get("Start Date")
        end = row.get("endDate") or row.get("end") or row.get("End Date")
        education.append(
            {
                "school": row.get("school") or row.get("schoolName") or row.get("School", ""),
                "degree": row.get("degreeName") or row.get("degree") or row.get("Degree", ""),
                "start": _extract_date(start),
                "end": _extract_date(end),
            }
        )
    return education


def _parse_json_payload(blob: bytes) -> dict:
    payload = json.loads(blob.decode("utf-8"))
    if isinstance(payload, list) and payload and isinstance(payload[0], dict):
        payload = payload[0]
    basics = payload.get("profile") or payload.get("basics") or {}
    summary = payload.get("summary") or payload.get("headline") or ""
    skills = payload.get("skills") or []
    if not isinstance(skills, list):
        skills = []
    experience_data = payload.get("positions") or payload.get("experience") or []
    if not isinstance(experience_data, list):
        experience_data = []
    projects_data = payload.get("projects") or []
    if not isinstance(projects_data, list):
        projects_data = []
    education_data = payload.get("education") or payload.get("schools") or []
    if not isinstance(education_data, list):
        education_data = []
    phone_numbers = basics.get("phoneNumbers")
    if isinstance(phone_numbers, list) and phone_numbers:
        first_number = phone_numbers[0]
        phone = first_number.get("number") if isinstance(first_number, dict) else str(first_number)
    else:
        phone = basics.get("phone", "")
    links: List[Any] = []
    _extend_links(links, basics.get("links"))
    for key in (
        "websites",
        "website",
        "social",
        "socialLinks",
        "profileWebsite",
        "profileWebsites",
    ):
        _extend_links(links, payload.get(key))
        _extend_links(links, basics.get(key))
    contact_info = payload.get("profileContactInfo") or {}
    for key in ("websites", "social"):
        _extend_links(links, contact_info.get(key))
    return {
        "basics": {
            "name": basics.get("fullName")
            or " ".join(filter(None, [basics.get("firstName"), basics.get("lastName")]))
            or basics.get("name", ""),
            "title": basics.get("headline") or basics.get("title") or "",
            "email": basics.get("emailAddress") or basics.get("email") or "",
            "phone": phone,
            "location": basics.get("location", {}).get("name")
            if isinstance(basics.get("location"), dict)
            else basics.get("location", ""),
            "links": links,
        },
        "summary": summary,
        "experience": _parse_positions(experience_data),
        "projects": _parse_projects(projects_data),
        "education": _parse_education(education_data),
        "skills": skills or [],
    }


def _parse_csv_payload(blob: bytes) -> dict:
    text = blob.decode("utf-8")
    reader = csv.DictReader(io.StringIO(text))
    rows = list(reader)
    return {
        "basics": {},
        "summary": "",
        "experience": _parse_positions(rows),
        "projects": [],
        "education": [],
        "skills": [],
    }


def _parse_zip_payload(blob: bytes) -> dict:
    with ZipFile(io.BytesIO(blob)) as archive:
        # Prefer JSON payloads
        json_members = [
            member
            for member in archive.namelist()
            if member.lower().endswith(".json")
        ]
        if json_members:
            with archive.open(json_members[0]) as fp:
                return _parse_json_payload(fp.read())
        csv_members = [
            member for member in archive.namelist() if member.lower().endswith(".csv")
        ]
        if csv_members:
            with archive.open(csv_members[0]) as fp:
                return _parse_csv_payload(fp.read())
    raise HTTPException(status_code=400, detail="Unsupported LinkedIn export archive.")


async def parse_linkedin_export(upload: UploadFile) -> dict:
    """Parse a LinkedIn export file into a raw resume payload."""
    payload = await upload.read()
    if not payload:
        raise HTTPException(status_code=400, detail="Empty file.")
    extension = Path(upload.filename or "").suffix.lower()

    if extension == ".zip":
        raw = _parse_zip_payload(payload)
    elif extension == ".json":
        raw = _parse_json_payload(payload)
    elif extension == ".csv":
        raw = _parse_csv_payload(payload)
    else:
        raise HTTPException(status_code=400, detail="Unsupported LinkedIn export format.")

    return raw
