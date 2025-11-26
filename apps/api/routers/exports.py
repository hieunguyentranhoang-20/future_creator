"""Export endpoints for resume outputs."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from apps.api.models import ExportPdfRequest, ExportPdfResponse
from apps.api.services.templates import (
    export_file_path,
    get_template,
    render_resume_pdf,
)

router = APIRouter(prefix="/api/export", tags=["export"])
DOWNLOAD_TTL_SECONDS = 900


@router.post("/pdf", response_model=ExportPdfResponse)
async def export_pdf(payload: ExportPdfRequest) -> ExportPdfResponse:
    """Render a resume into the requested template."""

    template = get_template(payload.template_id)
    paper = payload.paper or template.default_paper
    try:
        token, file_path = render_resume_pdf(payload.resume, template, paper)
    except RuntimeError as exc:  # pragma: no cover
        raise HTTPException(status_code=502, detail="export_render_failed") from exc

    if not file_path.exists():
        raise HTTPException(status_code=502, detail="export_render_failed")

    return ExportPdfResponse(
        template_id=template.id,
        download_url=f"/api/export/pdf/{token}",
        paper=paper,
        expires_in=DOWNLOAD_TTL_SECONDS,
    )


@router.get("/pdf/{token}")
async def download_pdf(token: str) -> FileResponse:
    """Stream the rendered PDF for a previously created export."""

    file_path = export_file_path(token)
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="export_not_found")

    return FileResponse(
        file_path,
        media_type="application/pdf",
        filename=f"future-creator-{token}.pdf",
    )
