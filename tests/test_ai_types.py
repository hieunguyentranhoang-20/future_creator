from __future__ import annotations

from apps.api.models import (
    LinkedInFormatRequest,
    LinkedInFormatResponse,
    PlanRequest,
    PlanResponse,
    PlanTask,
    ResumeSchema,
    RubricItem,
    ScoreRequest,
    ScoreResponse,
)


def sample_resume() -> ResumeSchema:
    return ResumeSchema(
        basics={
            "name": "Jane Doe",
            "title": "Product Manager",
            "email": "jane@example.com",
            "phone": "+1-555-0000",
            "location": "Remote",
            "links": ["https://example.com"],
        },
        summary="Seasoned PM driving AI products.",
        experience=[],
        projects=[],
        education=[],
        skills=["Leadership", "AI Strategy"],
        locale="en",
    )


def test_score_models_accept_data():
    resume = sample_resume()
    request = ScoreRequest(resume=resume, targetRole="Head of Product", locale="en")
    rubric_item = RubricItem(
        criterion="impact",
        score=18,
        max=20,
        comment="Strong quantifiable outcomes.",
    )
    response = ScoreResponse(
        score=72,
        rubric=[rubric_item],
        missingKeywords=["OKR"],
        suggestions=["Highlight roadmap ownership."],
    )

    assert request.model_dump().keys() == {"resume", "targetRole", "locale"}
    assert response.model_dump().keys() == {
        "score",
        "rubric",
        "missingKeywords",
        "suggestions",
    }
    assert response.rubric[0].criterion == "impact"


def test_plan_models_accept_data():
    resume = sample_resume()
    task = PlanTask(title="Research competitor tools")
    request = PlanRequest(resume=resume, goal="AI Product Lead", timeBudgetPerWeek=5)
    response = PlanResponse(
        plan30=[task],
        plan60=[],
        plan90=[],
        resources=["https://product.example.com"],
    )

    assert request.timeBudgetPerWeek == 5
    assert response.plan30[0].title == "Research competitor tools"
    assert response.resources == ["https://product.example.com"]


def test_linkedin_format_models_accept_data():
    resume = sample_resume()
    request = LinkedInFormatRequest(resume=resume, locale=None)
    response = LinkedInFormatResponse(
        about="Product leader passionate about AI.",
        experiences=[],
        projects=[],
        headline="AI Product Lead",
    )

    assert request.locale is None
    assert response.model_dump().keys() == {"about", "experiences", "projects", "headline"}
