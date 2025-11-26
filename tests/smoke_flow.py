"""End-to-end smoke covering import → score → rewrite → plan → LinkedIn → export."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from apps.api.main import create_app
from apps.api.models import (
    Link,
    LinkedInProfileResponse,
    PlanResponse,
    PlanTask,
    RewriteAlternative,
    RewriteResponse,
    RubricItem,
    ScoreResponse,
    Suggestion,
)

client = TestClient(create_app())


def sample_resume(locale: str = "en") -> dict:
    return {
        "basics": {
            "name": "Smoke Tester",
            "title": "Automation Engineer",
            "email": "smoke@example.com",
            "phone": "+84-000-0000",
            "location": "HCMC",
            "links": ["https://linkedin.com/in/smoke"],
        },
        "summary": "Loves validating flows end-to-end.",
        "experience": [
            {
                "company": "Future Creator",
                "role": "QA Lead",
                "start": "2022-01",
                "end": None,
                "bullets": [
                    "Introduced deterministic smoke tests.",
                    "Documented happy-path verifications.",
                ],
                "tech": ["Python", "FastAPI"],
            }
        ],
        "projects": [],
        "education": [],
        "skills": ["Testing", "Automation"],
        "locale": locale,
    }


def test_main_flow(monkeypatch) -> None:
    rewriter = pytest.importorskip("apps.api.services.ai.rewriter")

    def fake_score(_req):
        return ScoreResponse(
            score=77,
            rubric=[
                RubricItem(criterion="impact", score=17, max=20, comment="Solid impact."),
                RubricItem(criterion="clarity", score=16, max=20, comment="Clear writing."),
                RubricItem(criterion="keywords", score=15, max=20, comment="Matches JD."),
                RubricItem(criterion="format", score=15, max=20, comment="Format ok."),
                RubricItem(criterion="quantification", score=14, max=20, comment="Add metrics."),
            ],
            missingKeywords=["OKR"],
            suggestions=[Suggestion(field="experience", message="Add quant metrics to top role.")],
        )

    def fake_rewrite(_req):
        return RewriteResponse(
            alternatives=[
                RewriteAlternative(
                    id="rewrite-1",
                    label="More concise",
                    text="Accelerated delivery of AI tooling across Future Creator pods.",
                    rationale="Highlights scope + action.",
                )
            ]
        )

    def fake_plan(_req):
        return PlanResponse(
            plan30=[
                PlanTask(
                    id="plan30-1",
                    title="Audit summary",
                    description="Tighten intro with metrics.",
                    deliverable="Updated summary",
                    focusArea="summary",
                )
            ],
            plan60=[
                PlanTask(
                    id="plan60-1",
                    title="Ship portfolio project",
                    description="Build metrics-rich case study.",
                    deliverable="Case study",
                )
            ],
            plan90=[],
            resources=[Link(title="VN networking guide", url="https://example.com/network")],
        )

    def fake_linkedin(_req):
        profile = {
            "headlineEn": {"text": "QA Engineer · AI"},
            "headlineVi": {"text": "Kỹ sư QA AI"},
            "aboutEn": {"text": "English summary"},
            "aboutVi": {"text": "Tóm tắt tiếng Việt"},
            "experienceEn": [],
            "experienceVi": [],
            "skillsEn": ["Automation"],
            "skillsVi": ["Tự động hóa"],
        }
        return LinkedInProfileResponse(profile=profile)

    monkeypatch.setattr("apps.api.services.ai.scorer.generate_resume_score", fake_score)
    monkeypatch.setattr(rewriter, "rewrite_section", fake_rewrite)
    monkeypatch.setattr("apps.api.services.ai.planner.generate_plan", fake_plan)
    monkeypatch.setattr("apps.api.services.ai.linkedin.format_profile", fake_linkedin)

    health = client.get("/health")
    assert health.status_code == 200

    manual_payload = {"resume": sample_resume()}
    manual_response = client.post("/api/import/manual", json=manual_payload)
    assert manual_response.status_code == 200
    manual_body = manual_response.json()
    assert manual_body["resume"]["basics"]["name"] == "Smoke Tester"

    score_response = client.post(
        "/api/resume/score",
        json={"resume": sample_resume(), "targetRole": "Senior QA", "locale": "en"},
    )
    assert score_response.status_code == 200
    assert score_response.json()["score"] == 77

    rewrite_response = client.post(
        "/api/resume/rewrite",
        json={"section": "summary", "text": "I build stuff", "targetRole": "Senior QA"},
    )
    assert rewrite_response.status_code == 200
    assert rewrite_response.json()["alternatives"][0]["label"] == "More concise"

    plan_response = client.post(
        "/api/advice/plan",
        json={"resume": sample_resume(), "goal": "QA Lead", "timeBudgetPerWeek": 8},
    )
    assert plan_response.status_code == 200
    assert plan_response.json()["plan30"][0]["focusArea"] == "summary"

    linkedin_response = client.post(
        "/api/linkedin/format",
        json={"resume": sample_resume(), "locale": "en"},
    )
    assert linkedin_response.status_code == 200
    profile = linkedin_response.json()["profile"]
    assert profile["headlineEn"]["text"]
    assert profile["headlineVi"]["text"]

    export_payload = {
        "resume": sample_resume(),
        "templateId": "clean",
    }
    export_response = client.post("/api/export/pdf", json=export_payload)
    assert export_response.status_code == 200
    export_body = export_response.json()
    assert export_body["templateId"] == "clean"
    assert export_body["downloadUrl"].startswith("/api/export/pdf/")
