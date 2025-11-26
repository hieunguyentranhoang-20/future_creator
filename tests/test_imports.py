from __future__ import annotations

from pathlib import Path

from fastapi.testclient import TestClient

from apps.api.main import app
from apps.api.models import ResumeSchema


client = TestClient(app)
FIXTURES = Path(__file__).parent / "fixtures"


def test_import_linkedin_export_json():
    file_path = FIXTURES / "linkedin_export_sample.json"
    with file_path.open("rb") as fp:
        response = client.post(
            "/api/import/linkedin-export",
            files={"file": ("linkedin_export_sample.json", fp, "application/json")},
        )

    assert response.status_code == 200
    payload = response.json()
    resume = ResumeSchema(**payload["resume"])
    assert resume.summary
    assert resume.basics.name == "Jane Doe"
    assert resume.basics.title == "Senior Product Manager"
    assert resume.basics.email == "jane.doe@example.com"
    assert resume.experience
    assert resume.experience[0].company == "Future Creator"
    assert resume.experience[0].start == "2021-03"
    assert resume.projects
    assert len(resume.skills) >= 4
    assert resume.locale == "en"


def test_import_resume_file_pdf():
    file_path = FIXTURES / "resume_sample.pdf"
    with file_path.open("rb") as fp:
        response = client.post(
            "/api/import/resume-file",
            files={"file": ("resume_sample.pdf", fp, "application/pdf")},
        )

    assert response.status_code == 200
    payload = response.json()
    resume = ResumeSchema(**payload["resume"])
    quality = payload["quality"]

    assert quality == {"textExtracted": True, "ocrUsed": False}
    assert resume.basics.name == "Jane Doe"
    assert resume.basics.location == "Ho Chi Minh City"
    assert resume.summary
    assert resume.experience
    assert resume.experience[0].bullets  # ensure bullets not empty
    assert "Product Strategy" in resume.skills
    assert "Python" in resume.skills
    assert resume.locale == "vi"


def test_import_manual_partial_resume():
    payload = {
        "resume": {
            "basics": {
                "name": "Manual User",
                "title": "",
                "email": "manual@example.com",
                "phone": "",
                "location": "Remote",
            },
            "experience": [
                {
                    "company": "Future Creator",
                    "role": "Builder",
                    "start": "2024-01",
                    "end": None,
                    "bullets": ["Launched intake parser for beta users."],
                    "tech": ["Python"],
                }
            ],
            "skills": [],
        }
    }
    response = client.post("/api/import/manual", json=payload)
    assert response.status_code == 200
    data = response.json()
    resume = ResumeSchema(**data["resume"])
    assert resume.summary  # fallback to bullet text
    assert resume.skills == ["Python"]
    assert data["importJobId"] >= 1
