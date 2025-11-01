from __future__ import annotations

from fastapi import APIRouter

from ..models.ai import ResumeScoreRequest
from ..services.ai import scorer

router = APIRouter(tags=["ai"])


@router.post("/resume/score")
def resume_score(payload: ResumeScoreRequest):
    result = scorer.score_resume(payload)
    return result.model_dump(by_alias=True)

