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


def make_client() -> TestClient:
    app = create_app()
    return TestClient(app)


def test_health_endpoint():
    client = make_client()
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "future-creator-api"}


def test_templates_endpoint():
    client = make_client()
    response = client.get("/api/templates")
    assert response.status_code == 200
    data = response.json()
    assert "templates" in data
    assert len(data["templates"]) >= 1
    template = data["templates"][0]
    assert {"id", "name", "description", "supportedLocales", "defaultPaper"}.issubset(template.keys())


def test_export_pdf_endpoint():
    client = make_client()
    payload = {
        "resume": {
            "basics": {
                "name": "Test User",
                "title": "Engineer",
                "email": "test@example.com",
                "phone": "",
                "location": "Remote",
                "links": [],
            },
            "summary": "",
            "experience": [],
            "projects": [],
            "education": [],
            "skills": [],
            "locale": "en",
        },
        "templateId": "clean",
    }
    response = client.post("/api/export/pdf", json=payload)
    assert response.status_code == 200
    body = response.json()
    assert body["templateId"] == "clean"
    assert body["downloadUrl"].startswith("/api/export/pdf/")
    assert body["paper"] == "A4"
    assert body["expiresIn"] == 900

    download = client.get(body["downloadUrl"])
    assert download.status_code == 200
    assert download.headers["content-type"] == "application/pdf"
    assert download.content[:4] == b"%PDF"


def _resume_payload() -> dict:
    return {
        "basics": {
            "name": "Test User",
            "title": "Engineer",
            "email": "test@example.com",
            "phone": "",
            "location": "Remote",
            "links": [],
        },
        "summary": "Engineering generalist shipping AI tooling.",
        "experience": [],
        "projects": [],
        "education": [],
        "skills": ["Python"],
        "locale": "en",
    }


def test_ai_endpoints_flow(monkeypatch):
    client = make_client()

    def fake_score(_req):
        return ScoreResponse(
            score=82,
            rubric=[
                RubricItem(criterion="impact", score=18, max=20, comment="Strong impact."),
                RubricItem(criterion="clarity", score=16, max=20, comment="Solid clarity."),
                RubricItem(criterion="keywords", score=16, max=20, comment="Matches JD."),
                RubricItem(criterion="format", score=18, max=20, comment="Consistent format."),
                RubricItem(criterion="quantification", score=14, max=20, comment="Add metrics."),
            ],
            missingKeywords=["OKR"],
            suggestions=[Suggestion(field="summary", message="Lead with metrics.")],
        )

    def fake_rewrite(_req):
        return RewriteResponse(
            alternatives=[
                RewriteAlternative(
                    id="opt-1",
                    label="More impact",
                    text="Scaled AI onboarding, cutting ramp time by 30%.",
                    rationale="Highlights measurable outcome.",
                )
            ]
        )

    def fake_plan(_req):
        return PlanResponse(
            plan30=[
                PlanTask(
                    id="plan30-1",
                    title="Audit resume",
                    description="Tighten bullets with metrics.",
                    deliverable="Rewritten resume",
                )
            ],
            plan60=[],
            plan90=[],
            resources=[Link(title="Planner", url="https://example.com/planner")],
        )

    def fake_linkedin(_req):
        profile = {
            "headlineEn": {"text": "Engineer · AI Automation"},
            "headlineVi": {"text": "Kỹ sư AI"},
            "aboutEn": {"text": "English summary"},
            "aboutVi": {"text": "Tóm tắt"},
            "experienceEn": [],
            "experienceVi": [],
            "skillsEn": ["Python"],
            "skillsVi": ["Python"],
        }
        return LinkedInProfileResponse(profile=profile)

    monkeypatch.setattr("apps.api.routers.ai.score_resume", fake_score)
    monkeypatch.setattr("apps.api.routers.ai.rewrite_section", fake_rewrite)
    monkeypatch.setattr("apps.api.routers.ai.generate_plan", fake_plan)
    monkeypatch.setattr("apps.api.routers.ai.format_profile", fake_linkedin)

    manual = client.post("/api/import/manual", json={"resume": _resume_payload()})
    assert manual.status_code == 200

    score = client.post(
        "/api/resume/score",
        json={"resume": _resume_payload(), "targetRole": "Staff Engineer", "locale": "en"},
    )
    assert score.status_code == 200
    assert score.json()["score"] == 82

    rewrite = client.post(
        "/api/resume/rewrite",
        json={"section": "summary", "text": "Ship stuff", "targetRole": "Staff Engineer"},
    )
    assert rewrite.status_code == 200
    assert rewrite.json()["alternatives"][0]["label"] == "More impact"

    plan = client.post(
        "/api/advice/plan",
        json={"resume": _resume_payload(), "goal": "AI Lead", "timeBudgetPerWeek": 6},
    )
    assert plan.status_code == 200
    assert plan.json()["plan30"][0]["title"] == "Audit resume"

    linkedin = client.post("/api/linkedin/format", json={"resume": _resume_payload(), "locale": "en"})
    assert linkedin.status_code == 200
    profile = linkedin.json()["profile"]
    assert profile["headlineEn"]["text"]
    assert profile["aboutVi"]["text"]
