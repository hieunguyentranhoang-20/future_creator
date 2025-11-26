"""Models for template metadata and export payloads."""

from __future__ import annotations

from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field

from .resume import ResumeSchema

PaperSize = Literal["A4", "Letter"]


class TemplateMeta(BaseModel):
    id: str
    name: str
    description: str
    supported_locales: List[Literal["en", "vi"]] = Field(alias="supportedLocales")
    default_paper: PaperSize = Field(alias="defaultPaper")
    preview_url: Optional[str] = Field(default=None, alias="previewUrl")

    model_config = ConfigDict(populate_by_name=True)


class TemplateListResponse(BaseModel):
    templates: List[TemplateMeta]


class ExportPdfRequest(BaseModel):
    resume: ResumeSchema
    template_id: str = Field(alias="templateId")
    paper: Optional[PaperSize] = None

    model_config = ConfigDict(populate_by_name=True)


class ExportPdfResponse(BaseModel):
    template_id: str = Field(alias="templateId")
    download_url: str = Field(alias="downloadUrl")
    paper: PaperSize
    expires_in: int = Field(alias="expiresIn")

    model_config = ConfigDict(populate_by_name=True)
