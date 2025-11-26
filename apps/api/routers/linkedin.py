"""LinkedIn profile formatter routes."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException
from pydantic import ValidationError

from apps.api.models import LinkedInProfileRequest, LinkedInProfileResponse
from apps.api.services.ai.exceptions import LLMUnavailableError
from apps.api.services.ai.linkedin import format_profile

router = APIRouter(prefix="/api/linkedin", tags=["linkedin"])


def _ai_error(status: int, code: str, message: str) -> HTTPException:
    return HTTPException(status_code=status, detail={"error": {"code": code, "message": message}})


@router.post("/format", response_model=LinkedInProfileResponse)
def linkedin_format(req: LinkedInProfileRequest) -> LinkedInProfileResponse:
    try:
        return format_profile(req)
    except LLMUnavailableError as exc:
        raise _ai_error(503, "ai_unavailable", str(exc)) from exc
    except ValidationError as exc:
        raise _ai_error(500, "ai_response_invalid", "Unable to parse LinkedIn profile response.") from exc
