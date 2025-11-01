from fastapi.testclient import TestClient

from apps.api.main import create_app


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


def test_resume_score_stub_behavior(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "")
    client = make_client()

    payload = {
        "resume": sample_resume(),
        "targetRole": "Software Engineer",
        "locale": "en",
    }
    response = client.post("/api/resume/score", json=payload)
    assert response.status_code == 200

    body = response.json()
    assert body["score"] == 70
    assert len(body["rubric"]) == 5
    assert isinstance(body["missingKeywords"], list)
    assert isinstance(body["suggestions"], list)

    repeat = client.post("/api/resume/score", json=payload).json()
    assert repeat == body

