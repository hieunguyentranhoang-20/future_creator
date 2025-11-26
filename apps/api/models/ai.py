"""Pydantic models used by AI-related routes."""

from __future__ import annotations

from typing import List, Literal, Optional

from pydantic import BaseModel, ConfigDict, Field, model_validator

from .resume import ResumeSchema

CriterionLiteral = Literal["impact", "clarity", "keywords", "format", "quantification"]
SuggestionFieldLiteral = Literal["summary", "experience", "projects", "skills", "education", "formatting", "overall"]
RewriteSectionLiteral = Literal["summary", "experience", "project", "skills"]
LinkedInLocaleLiteral = Literal["en", "vi"]


class Suggestion(BaseModel):
    field: SuggestionFieldLiteral
    message: str


class RubricItem(BaseModel):
    criterion: CriterionLiteral
    score: int
    max: int = 20
    comment: str


class ScoreRequest(BaseModel):
    resume: ResumeSchema
    target_role: str = Field(alias="targetRole")
    locale: Optional[LinkedInLocaleLiteral] = None

    model_config = ConfigDict(populate_by_name=True)


class ScoreResponse(BaseModel):
    score: int
    rubric: List[RubricItem]
    missing_keywords: List[str] = Field(default_factory=list, alias="missingKeywords")
    suggestions: List[Suggestion]

    model_config = ConfigDict(populate_by_name=True)


class ResumeScoreRequest(ScoreRequest):
    """Alias retained for schema references."""


class ResumeScoreResponse(ScoreResponse):
    """Alias retained for schema references."""


class Link(BaseModel):
    title: str
    url: str

    @model_validator(mode="before")
    @classmethod
    def _coerce_from_string(cls, value: object) -> object:
        if isinstance(value, str):
            return {"title": value, "url": value}
        return value


class RewriteRequest(BaseModel):
    section: RewriteSectionLiteral
    text: str
    target_role: Optional[str] = Field(default=None, alias="targetRole")
    locale: Optional[LinkedInLocaleLiteral] = None

    model_config = ConfigDict(populate_by_name=True)


class RewriteAlternative(BaseModel):
    id: str
    label: str
    text: str
    rationale: Optional[str] = None


class RewriteResponse(BaseModel):
    alternatives: List[RewriteAlternative]


class PlanTask(BaseModel):
    id: str
    title: str
    description: str = ""
    deliverable: str = ""
    estimate_hours: Optional[int] = Field(default=None, alias="estimateHours")
    focus_area: Optional[str] = Field(default=None, alias="focusArea")
    links: List[Link] = Field(default_factory=list)

    model_config = ConfigDict(populate_by_name=True)

    @property
    def estimateHours(self) -> Optional[int]:
        return self.estimate_hours

    @property
    def focusArea(self) -> Optional[str]:
        return self.focus_area


class PlanRequest(BaseModel):
    resume: ResumeSchema
    goal: str
    time_budget_per_week: Optional[int] = Field(default=None, alias="timeBudgetPerWeek")

    model_config = ConfigDict(populate_by_name=True)

    @property
    def timeBudgetPerWeek(self) -> Optional[int]:
        return self.time_budget_per_week


class PlanResponse(BaseModel):
    plan30: List[PlanTask]
    plan60: List[PlanTask]
    plan90: List[PlanTask]
    resources: List[Link]


class LinkedInHeadline(BaseModel):
    text: str


class LinkedInAbout(BaseModel):
    text: str


class LinkedInExperienceItem(BaseModel):
    title: str
    company: str
    location: str = ""
    start_date: Optional[str] = Field(default=None, alias="startDate")
    end_date: Optional[str] = Field(default=None, alias="endDate")
    description: str = ""

    model_config = ConfigDict(populate_by_name=True)


class LinkedInProfile(BaseModel):
    headline_en: LinkedInHeadline = Field(alias="headlineEn")
    headline_vi: LinkedInHeadline = Field(alias="headlineVi")
    about_en: LinkedInAbout = Field(alias="aboutEn")
    about_vi: LinkedInAbout = Field(alias="aboutVi")
    experience_en: List[LinkedInExperienceItem] = Field(default_factory=list, alias="experienceEn")
    experience_vi: List[LinkedInExperienceItem] = Field(default_factory=list, alias="experienceVi")
    skills_en: List[str] = Field(default_factory=list, alias="skillsEn")
    skills_vi: List[str] = Field(default_factory=list, alias="skillsVi")

    model_config = ConfigDict(populate_by_name=True)

    @property
    def headlineEn(self) -> LinkedInHeadline:
        return self.headline_en

    @property
    def headlineVi(self) -> LinkedInHeadline:
        return self.headline_vi

    @property
    def aboutEn(self) -> LinkedInAbout:
        return self.about_en

    @property
    def aboutVi(self) -> LinkedInAbout:
        return self.about_vi

    @property
    def experienceEn(self) -> List[LinkedInExperienceItem]:
        return self.experience_en

    @property
    def experienceVi(self) -> List[LinkedInExperienceItem]:
        return self.experience_vi

    @property
    def skillsEn(self) -> List[str]:
        return self.skills_en

    @property
    def skillsVi(self) -> List[str]:
        return self.skills_vi


class LinkedInProfileRequest(BaseModel):
    resume: ResumeSchema
    target_role: Optional[str] = Field(default=None, alias="targetRole")
    locale: LinkedInLocaleLiteral = "en"

    model_config = ConfigDict(populate_by_name=True)


class LinkedInProfileResponse(BaseModel):
    profile: LinkedInProfile


# Backwards-compatible aliases for older imports.
LinkedInFormatRequest = LinkedInProfileRequest
LinkedInFormatResponse = LinkedInProfileResponse
