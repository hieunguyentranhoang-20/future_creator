"""Resume and rubric schema definitions shared across the API."""

from __future__ import annotations

from typing import List, Literal, Optional

from pydantic import BaseModel, Field, constr

MonthString = constr(pattern=r"^\d{4}-(0[1-9]|1[0-2])$")
YearString = constr(pattern=r"^\d{4}$")


class ResumeBasics(BaseModel):
    name: str
    title: str
    email: str
    phone: str
    location: str
    links: List[str] = Field(default_factory=list)


class ResumeExperienceItem(BaseModel):
    company: str
    role: str
    start: Optional[MonthString] = None
    end: Optional[MonthString] = None
    bullets: List[str] = Field(default_factory=list)
    tech: List[str] = Field(default_factory=list)


class ResumeProjectItem(BaseModel):
    name: str
    url: str
    bullets: List[str] = Field(default_factory=list)
    tech: List[str] = Field(default_factory=list)
    impact: str


class ResumeEducationItem(BaseModel):
    school: str
    degree: str
    start: Optional[YearString] = None
    end: Optional[YearString] = None


class ResumeSchema(BaseModel):
    basics: ResumeBasics
    summary: str = ""
    experience: List[ResumeExperienceItem] = Field(default_factory=list)
    projects: List[ResumeProjectItem] = Field(default_factory=list)
    education: List[ResumeEducationItem] = Field(default_factory=list)
    skills: List[str] = Field(default_factory=list)
    locale: Literal["en", "vi"] = "en"


class Rubric(BaseModel):
    criterion: Literal["impact", "clarity", "keywords", "format", "quantification"]
    score: int
    max: int
    comment: str
