import json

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
)
from apps.api.services.ai.exceptions import LLMUnavailableError


def make_client():
    app = create_app()
    return TestClient(app)


def sample_resume(locale: str = "en"):
    return {
        "basics": {
            "name": "Alex Nguyen",
            "title": "Software Engineer",
            "email": "alex@example.com",
            "phone": "",
            "location": "HCMC",
            "links": ["https://github.com/alex"],
        },
        "summary": "Engineer shipping data-heavy products with quick iterations.",
        "experience": [
            {
                "company": "FutureLabs",
                "role": "Backend Engineer",
                "start": "2022-01",
                "end": None,
                "bullets": [
                    "Improved ETL throughput by 40% by batching workloads.",
                    "Partnered with product to scope analytics experiments.",
                ],
                "tech": ["Python", "Postgres", "gRPC"],
            }
        ],
        "projects": [
            {
                "name": "Resume Copilot",
                "url": "https://resume.example",
                "bullets": ["Built a resume scoring feature with deterministic heuristics."],
                "tech": ["FastAPI", "React"],
                "impact": "Adopted by 200+ early testers in 4 weeks.",
            }
        ],
        "education": [
            {
                "school": "UIT",
                "degree": "BSc Computer Science",
                "start": "2017",
                "end": "2021",
            }
        ],
        "skills": ["Python", "SQL", "FastAPI", "AWS"],
        "locale": locale,
    }


def test_resume_score_behavior(monkeypatch):
    monkeypatch.setattr("apps.api.services.ai.scorer._has_api_key", lambda: True)

    def fake_completion(_messages):
        return json.dumps(
            {
                "score": 88,
                "rubric": [
                    {"criterion": "impact", "score": 18, "max": 20, "comment": "Great impact."},
                    {"criterion": "clarity", "score": 18, "max": 20, "comment": "Clear writing."},
                    {"criterion": "keywords", "score": 18, "max": 20, "comment": "Matches JD."},
                    {"criterion": "quantification", "score": 16, "max": 20, "comment": "Add more metrics."},
                    {"criterion": "format", "score": 18, "max": 20, "comment": "Consistent formatting."},
                ],
                "missingKeywords": ["OKR"],
                "suggestions": [{"field": "experience", "message": "Add quantified bullet to top role."}],
            }
        )

    monkeypatch.setattr("apps.api.services.ai.scorer._complete_json", fake_completion)
    client = make_client()

    payload = {
        "resume": sample_resume(),
        "targetRole": "Software Engineer",
        "locale": "en",
    }
    response = client.post("/api/resume/score", json=payload)
    assert response.status_code == 200

    body = response.json()
    assert 0 <= body["score"] <= 100
    assert len(body["rubric"]) == 5
    assert isinstance(body["missingKeywords"], list)
    assert isinstance(body["suggestions"], list)
    assert {"field", "message"} <= set(body["suggestions"][0].keys())


def test_plan_structure(monkeypatch):
    def fake_plan(_req):
        task = PlanTask(
            id="plan30-1",
            title="Weeks 1-2",
            description="Audit resume and capture metric gaps.",
            deliverable="Resume audit doc",
            estimateHours=4,
            focusArea="resume",
            links=[Link(title="ATS checklist", url="https://example.com/ats")],
        )
        return PlanResponse(
            plan30=[task],
            plan60=[
                PlanTask(
                    id="plan60-1",
                    title="Weeks 5-6",
                    description="Ship portfolio project.",
                    deliverable="Case study",
                    estimateHours=8,
                )
            ],
            plan90=[
                PlanTask(
                    id="plan90-1",
                    title="Weeks 9-10",
                    description="Run mock interviews.",
                    deliverable="Interview log",
                    estimateHours=6,
                )
            ],
            resources=[Link(title="VN networking guide", url="https://example.com/network")],
        )

    monkeypatch.setattr("apps.api.routers.ai.generate_plan", fake_plan)
    client = make_client()

    payload = {
        "resume": sample_resume(),
        "goal": "Data Engineer",
        "timeBudgetPerWeek": 6,
    }
    response = client.post("/api/advice/plan", json=payload)
    assert response.status_code == 200

    body = response.json()
    assert len(body["plan30"]) == 1
    assert body["plan30"][0]["focusArea"] == "resume"
    assert len(body["plan60"]) == 1
    assert len(body["plan90"]) == 1
    assert body["resources"][0]["url"].startswith("https://")


def test_linkedin_formatter_returns_bilingual_fields(monkeypatch):
    def fake_linkedin(_req):
        profile = {
            "headlineEn": {"text": "Senior PM · AI"},
            "headlineVi": {"text": "Quản lý sản phẩm AI"},
            "aboutEn": {"text": "English summary"},
            "aboutVi": {"text": "Tóm tắt tiếng Việt"},
            "experienceEn": [
                {
                    "title": "Lead PM",
                    "company": "Future Creator",
                    "location": "HCMC",
                    "description": "Scaled AI editor.",
                }
            ],
            "experienceVi": [],
            "skillsEn": ["Leadership"],
            "skillsVi": ["Lãnh đạo"],
        }
        return LinkedInProfileResponse(profile=profile)

    monkeypatch.setattr("apps.api.routers.ai.format_profile", fake_linkedin)
    client = make_client()
    payload = {
        "resume": sample_resume(),
        "locale": "en",
    }
    response = client.post("/api/linkedin/format", json=payload)
    assert response.status_code == 200
    body = response.json()["profile"]
    assert body["headlineEn"]["text"]
    assert body["headlineVi"]["text"]
    assert body["aboutEn"]["text"]
    assert body["aboutVi"]["text"]
    assert isinstance(body["experienceEn"], list)
    assert isinstance(body["skillsVi"], list)


def test_rewrite_endpoint_happy_path(monkeypatch):
    rewriter = pytest.importorskip("apps.api.services.ai.rewriter")

    def fake_rewrite(_req):
        return RewriteResponse(
            alternatives=[
                RewriteAlternative(
                    id="option-1",
                    label="More concise",
                    text="Delivered 30% faster releases by streamlining QA.",
                    rationale="Focuses on metric up front.",
                )
            ]
        )

    monkeypatch.setattr(rewriter, "rewrite_section", fake_rewrite)

    client = make_client()
    payload = {
        "section": "summary",
        "text": "I ship code.",
        "targetRole": "Senior Engineer",
        "locale": "en",
    }
    response = client.post("/api/resume/rewrite", json=payload)
    assert response.status_code == 200
    body = response.json()
    assert len(body["alternatives"]) == 1
    assert {"id", "label", "text", "rationale"} <= set(body["alternatives"][0].keys())


def test_rewrite_endpoint_llm_unavailable(monkeypatch):
    rewriter = pytest.importorskip("apps.api.services.ai.rewriter")

    def fake_rewrite(_req):
        raise LLMUnavailableError("missing api key")

    monkeypatch.setattr(rewriter, "rewrite_section", fake_rewrite)

    client = make_client()
    payload = {"section": "summary", "text": "Need help", "targetRole": "Manager"}
    response = client.post("/api/resume/rewrite", json=payload)
    assert response.status_code == 503
    assert response.json()["detail"] == "LLM provider not configured"
