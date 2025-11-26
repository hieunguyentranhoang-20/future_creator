"""Helpers to persist imported resumes."""

from __future__ import annotations

from apps.api.db import record_resume_import
from apps.api.models import ResumeSchema


def record_import(resume: ResumeSchema, source: str, filename: str | None) -> int:
    """Persist the resume payload and return the created import job ID."""

    payload = resume.model_dump(mode="json")
    return record_resume_import(payload, source=source, filename=filename, locale=resume.locale)
