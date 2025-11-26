from __future__ import annotations

import json

import pytest

from apps.api.models import LinkedInProfileRequest, RewriteRequest, ResumeSchema
from apps.api.services.ai import linkedin, rewrite
from apps.api.services.ai.exceptions import LLMUnavailableError


def _sample_resume() -> ResumeSchema:
    return ResumeSchema(
        basics={
            "name": "Alex Nguyen",
            "title": "Senior Data Engineer",
            "email": "alex@example.com",
            "phone": "",
            "location": "HCMC",
            "links": ["https://example.com"],
        },
        summary="Data engineer building reliable analytics platforms for fintech scale-ups.",
        experience=[
            {
                "company": "FinOps",
                "role": "Data Engineer",
                "start": "2021-01",
                "end": None,
                "bullets": [
                    "Built event pipelines that processed 5B events/day.",
                    "Co-led migration to dbt + BigQuery.",
                ],
                "tech": ["Python", "BigQuery", "dbt"],
            }
        ],
        projects=[],
        education=[],
        skills=["Python", "SQL", "dbt", "BigQuery", "Airflow"],
        locale="en",
    )


def test_rewrite_fallback_without_api_key(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "")
    request = RewriteRequest(section="summary", text="Seasoned builder.", targetRole="Staff DE")

    response = rewrite.rewrite_section(request)

    assert len(response.alternatives) >= 2
    assert all(alt.text for alt in response.alternatives)


def test_rewrite_with_mocked_llm(monkeypatch):
    monkeypatch.setattr("apps.api.services.ai.rewrite.has_llm_api_key", lambda: True)

    def fake_complete(_messages, _settings):
        return json.dumps(
            {
                "alternatives": [
                    {
                        "id": "option-1",
                        "label": "Concise",
                        "text": "Improved text.",
                        "rationale": "Cleaner phrasing.",
                    }
                ]
            }
        )

    monkeypatch.setattr("apps.api.services.ai.rewrite._complete_json", fake_complete)

    resp = rewrite.rewrite_section(
        RewriteRequest(section="summary", text="Seasoned builder.", targetRole="Staff DE")
    )
    assert resp.alternatives[0].text == "Improved text."


def test_linkedin_profile_generation(monkeypatch):
    monkeypatch.setattr("apps.api.services.ai.linkedin.has_llm_api_key", lambda: True)

    def fake_complete(_messages, _settings):
        return json.dumps(
            {
                "profile": {
                    "headlineEn": {"text": "Data Engineer · Fintech Scale"},
                    "headlineVi": {"text": "Kỹ sư dữ liệu · Fintech"},
                    "aboutEn": {"text": "About EN."},
                    "aboutVi": {"text": "About VI."},
                    "experienceEn": [
                        {
                            "title": "Data Engineer",
                            "company": "FinOps",
                            "location": "Remote",
                            "startDate": "2021-01",
                            "endDate": None,
                            "description": "- Bullet one\n- Bullet two",
                        }
                    ],
                    "experienceVi": [
                        {
                            "title": "Kỹ sư dữ liệu",
                            "company": "FinOps",
                            "location": "Remote",
                            "startDate": "2021-01",
                            "endDate": None,
                            "description": "- Dòng một",
                        }
                    ],
                    "skillsEn": ["Python", "SQL"],
                    "skillsVi": ["Python", "SQL"],
                }
            }
        )

    monkeypatch.setattr("apps.api.services.ai.linkedin._complete_json", fake_complete)
    response = linkedin.format_profile(LinkedInProfileRequest(resume=_sample_resume()))
    assert response.profile.headlineEn.text.startswith("Data Engineer")
    assert response.profile.skillsEn == ["Python", "SQL"]


def test_linkedin_requires_api_key(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "")
    with pytest.raises(LLMUnavailableError):
        linkedin.format_profile(LinkedInProfileRequest(resume=_sample_resume()))
