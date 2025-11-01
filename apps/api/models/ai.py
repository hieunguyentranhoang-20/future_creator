"""Pydantic models used by AI-related routes."""

from __future__ import annotations

from typing import List, Literal, Optional

from pydantic import BaseModel, Field

from .resume import ResumeSchema


class RubricItem(BaseModel):
    criterion: Literal["impact", "clarity", "keywords", "format", "quantification"]
    score: int
    max: int
    comment: str


class ScoreRequest(BaseModel):
    resume: ResumeSchema
    targetRole: str
    locale: Optional[Literal["en", "vi"]] = None


class ScoreResponse(BaseModel):
    score: int
    rubric: List[RubricItem]
    missingKeywords: List[str]
    suggestions: List[str]


class PlanTask(BaseModel):
    title: str
    description: str = ""
    estimateHours: Optional[int] = None


class PlanRequest(BaseModel):
    resume: ResumeSchema
    goal: str
    timeBudgetPerWeek: Optional[int] = None


class PlanResponse(BaseModel):
    plan30: List[PlanTask]
    plan60: List[PlanTask]
    plan90: List[PlanTask]
    resources: List[str]


class LinkedInFormatRequest(BaseModel):
    resume: ResumeSchema
    locale: Optional[Literal["en", "vi"]] = None


class LinkedInFormatResponse(BaseModel):
    about: str
    experiences: List[str]
    projects: List[str]
    headline: str
