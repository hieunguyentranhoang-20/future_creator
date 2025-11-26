"""Resume template related endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Response

from apps.api.models import TemplateListResponse
from apps.api.services.templates import list_templates

router = APIRouter(prefix="/api/templates", tags=["templates"])


@router.get("", response_model=TemplateListResponse)
async def list_templates_route(response: Response) -> TemplateListResponse:
    """Return available resume templates."""

    response.headers["Cache-Control"] = "public, max-age=300"
    return TemplateListResponse(templates=list_templates())
