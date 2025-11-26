"""Import-related FastAPI routes."""

from __future__ import annotations

import logging

from fastapi import APIRouter, File, HTTPException, UploadFile
from pydantic import BaseModel

from apps.api.models import ResumeSchema
from apps.api.services.normalize import normalize_resume
from apps.api.services.parsers.linkedin import parse_linkedin_export
from apps.api.services.parsers.resume_file import parse_resume_file
from apps.api.services.persistence import record_import

router = APIRouter(prefix="/api/import", tags=["import"])
logger = logging.getLogger(__name__)


class ManualImportRequest(BaseModel):
    resume: dict


def _dump(resume: ResumeSchema) -> dict:
    return resume.model_dump(mode="json")


@router.post("/linkedin-export")
async def import_linkedin_export(file: UploadFile = File(...)) -> dict:
    try:
        raw = await parse_linkedin_export(file)
    except HTTPException:
        logger.exception("LinkedIn import failed for %s", file.filename)
        raise
    resume = normalize_resume(raw)
    job_id = record_import(resume, source="linkedin_export", filename=file.filename)
    return {"resume": _dump(resume), "importJobId": job_id}


@router.post("/resume-file")
async def import_resume_file(file: UploadFile = File(...)) -> dict:
    try:
        raw, quality = await parse_resume_file(file)
    except HTTPException:
        logger.exception("Resume file import failed for %s", file.filename)
        raise
    resume = normalize_resume(raw or {})
    job_id = record_import(resume, source="resume_file", filename=file.filename)
    return {"resume": _dump(resume), "quality": quality, "importJobId": job_id}


@router.post("/manual")
async def import_manual(payload: ManualImportRequest) -> dict:
    """Accept manual resume data and normalize it."""

    if not payload.resume:
        raise HTTPException(status_code=400, detail="manual_missing_resume")
    resume = normalize_resume(payload.resume)
    job_id = record_import(resume, source="manual", filename=None)
    return {"resume": _dump(resume), "importJobId": job_id}
