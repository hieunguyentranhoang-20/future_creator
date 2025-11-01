import pytest
from pydantic import ValidationError

from apps.api.models import ResumeSchema, Rubric


def sample_resume_payload() -> dict:
    return {
        "basics": {
            "name": "Hieu Nguyen",
            "title": "Software Engineer",
            "email": "hieu@example.com",
            "phone": "+84-123-456-789",
            "location": "Ho Chi Minh City, VN",
            "links": ["https://github.com/hieu"],
        },
        "summary": "Full-stack engineer with a focus on AI-assisted productivity.",
        "experience": [
            {
                "company": "Future Creator",
                "role": "Backend Engineer",
                "start": "2022-01",
                "end": None,
                "bullets": [
                    "Designed Pydantic-first APIs for resume ingestion.",
                    "Introduced automated resume scoring pipeline.",
                ],
                "tech": ["Python", "FastAPI", "Postgres"],
            }
        ],
        "projects": [
            {
                "name": "Resume Optimizer",
                "url": "https://resume.example.com",
                "bullets": [
                    "Implemented AI-assisted bullet rewriting.",
                    "Generated tailored LinkedIn summaries.",
                ],
                "tech": ["TypeScript", "Next.js"],
                "impact": "Improved applicant response rates by 35%.",
            }
        ],
        "education": [
            {
                "school": "HCMUT",
                "degree": "BSc Computer Science",
                "start": "2016",
                "end": "2020",
            }
        ],
        "skills": ["Python", "SQL", "FastAPI"],
        "locale": "vi",
    }


def test_resume_schema_accepts_valid_payload():
    resume = ResumeSchema(**sample_resume_payload())
    assert resume.basics.name == "Hieu Nguyen"
    assert resume.experience[0].end is None
    assert resume.locale == "vi"


def test_resume_schema_defaults_locale_to_en():
    payload = sample_resume_payload()
    payload.pop("locale")
    resume = ResumeSchema(**payload)
    assert resume.locale == "en"


def test_resume_schema_rejects_bad_month_format():
    payload = sample_resume_payload()
    payload["experience"][0]["start"] = "2022-7"
    with pytest.raises(ValidationError):
        ResumeSchema(**payload)


def test_rubric_enforces_allowed_criterion():
    rubric = Rubric(
        criterion="impact",
        score=18,
        max=20,
        comment="Strong quantification of results.",
    )
    assert rubric.score == 18

    with pytest.raises(ValidationError):
        Rubric(criterion="teamwork", score=10, max=20, comment="Outside rubric.")
