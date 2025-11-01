from __future__ import annotations

from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field


class ResumeBasics(BaseModel):
    name: str = ""
    title: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    links: List[str] = Field(default_factory=list)


class ResumeExperienceItem(BaseModel):
    company: str = ""
    role: str = ""
    start: Optional[str] = None
    end: Optional[str] = None
    bullets: List[str] = Field(default_factory=list)
    tech: List[str] = Field(default_factory=list)


class ResumeProjectItem(BaseModel):
    name: str = ""
    url: str = ""
    bullets: List[str] = Field(default_factory=list)
    tech: List[str] = Field(default_factory=list)
    impact: str = ""


class ResumeEducationItem(BaseModel):
    school: str = ""
    degree: str = ""
    start: Optional[str] = None
    end: Optional[str] = None


class ResumeSchema(BaseModel):
    basics: ResumeBasics = Field(default_factory=ResumeBasics)
    summary: str = ""
    experience: List[ResumeExperienceItem] = Field(default_factory=list)
    projects: List[ResumeProjectItem] = Field(default_factory=list)
    education: List[ResumeEducationItem] = Field(default_factory=list)
    skills: List[str] = Field(default_factory=list)
    locale: Literal["en", "vi"] = "en"


class RubricItem(BaseModel):
    criterion: Literal["impact", "clarity", "keywords", "format", "quantification"]
    score: int
    max: int = 20
    comment: str


class Suggestion(BaseModel):
    field: str
    message: str


class ResumeScoreResponse(BaseModel):
    score: int
    rubric: List[RubricItem]
    missingKeywords: List[str]
    suggestions: List[Suggestion]

    model_config = ConfigDict(populate_by_name=True, alias_generator=None)


class ResumeScoreRequest(BaseModel):
    resume: ResumeSchema
    target_role: str = Field(alias="targetRole")
    locale: Optional[Literal["en", "vi"]] = None

    model_config = ConfigDict(populate_by_name=True)

