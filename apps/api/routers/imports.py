"""Import-related FastAPI routes."""

from __future__ import annotations

from fastapi import APIRouter, File, UploadFile

from apps.api.services.parsers.linkedin import parse_linkedin_export
from apps.api.services.parsers.resume_file import parse_resume_file

router = APIRouter(prefix="/api/import", tags=["import"])


@router.post("/linkedin-export")
async def import_linkedin_export(file: UploadFile = File(...)) -> dict:
    resume = await parse_linkedin_export(file)
    return {"resume": resume.dict()}


@router.post("/resume-file")
async def import_resume_file(file: UploadFile = File(...)) -> dict:
    resume, quality = await parse_resume_file(file)
    return {"resume": resume.dict(), "quality": quality}
