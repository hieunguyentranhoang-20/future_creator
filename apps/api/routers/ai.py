"""Stub AI routes exposing schema contracts only."""

from __future__ import annotations

from fastapi import APIRouter

from apps.api.models import (
    LinkedInFormatRequest,
    LinkedInFormatResponse,
    PlanRequest,
    PlanResponse,
    ScoreRequest,
    ScoreResponse,
)

router = APIRouter()


@router.post("/api/resume/score", response_model=ScoreResponse)
def score(req: ScoreRequest) -> ScoreResponse:
    return ScoreResponse(
        score=70,
        rubric=[],
        missingKeywords=[],
        suggestions=[],
    )


@router.post("/api/advice/plan", response_model=PlanResponse)
def plan(req: PlanRequest) -> PlanResponse:
    return PlanResponse(
        plan30=[],
        plan60=[],
        plan90=[],
        resources=[],
    )


@router.post("/api/linkedin/format", response_model=LinkedInFormatResponse)
def format_linkedin(req: LinkedInFormatRequest) -> LinkedInFormatResponse:
    return LinkedInFormatResponse(
        about="",
        experiences=[],
        projects=[],
        headline="",
    )
