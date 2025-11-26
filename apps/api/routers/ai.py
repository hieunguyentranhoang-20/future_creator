"""AI routes for scoring, planning, and inline rewrites."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException
from pydantic import ValidationError

from apps.api.models import (
    LinkedInFormatRequest,
    LinkedInFormatResponse,
    PlanRequest,
    PlanResponse,
    RewriteRequest,
    RewriteResponse,
    ScoreRequest,
    ScoreResponse,
)
from apps.api.services.ai.exceptions import LLMUnavailableError
from apps.api.services.ai.linkedin import format_profile
from apps.api.services.ai.planner import generate_plan
from apps.api.services.ai.rewrite import rewrite_section
from apps.api.services.ai.scorer import score_resume

router = APIRouter(prefix="/api", tags=["ai"])


def _ai_error(status: int, code: str, message: str) -> HTTPException:
    return HTTPException(status_code=status, detail={"error": {"code": code, "message": message}})


@router.post("/resume/score", response_model=ScoreResponse)
def score(req: ScoreRequest) -> ScoreResponse:
    try:
        return score_resume(req)
    except LLMUnavailableError as exc:
        raise _ai_error(503, "ai_unavailable", str(exc)) from exc
    except ValidationError as exc:
        raise _ai_error(500, "ai_response_invalid", "Unable to parse AI score response.") from exc


@router.post("/advice/plan", response_model=PlanResponse)
def plan(req: PlanRequest) -> PlanResponse:
    try:
        return generate_plan(req)
    except LLMUnavailableError as exc:
        raise _ai_error(503, "ai_unavailable", str(exc)) from exc
    except ValidationError as exc:
        raise _ai_error(500, "ai_response_invalid", "Unable to parse AI plan response.") from exc


@router.post("/resume/rewrite", response_model=RewriteResponse)
def rewrite(req: RewriteRequest) -> RewriteResponse:
    try:
        return rewrite_section(req)
    except LLMUnavailableError as exc:
        raise _ai_error(503, "ai_unavailable", str(exc)) from exc
    except ValidationError as exc:
        raise _ai_error(500, "ai_response_invalid", "Unable to parse AI rewrite response.") from exc


@router.post("/linkedin/format", response_model=LinkedInFormatResponse)
def format_linkedin(req: LinkedInFormatRequest) -> LinkedInFormatResponse:
    return format_profile(req)
