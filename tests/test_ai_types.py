from __future__ import annotations

from apps.api.models import (
    Link,
    LinkedInProfileRequest,
    LinkedInProfileResponse,
    PlanRequest,
    PlanResponse,
    PlanTask,
    ResumeSchema,
    RewriteAlternative,
    RewriteRequest,
    RewriteResponse,
    RubricItem,
    ScoreRequest,
    ScoreResponse,
    Suggestion,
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
        suggestions=[Suggestion(field="experience", message="Highlight roadmap ownership.")],
    )

    assert set(request.model_dump(by_alias=True).keys()) == {"resume", "targetRole", "locale"}
    assert set(response.model_dump(by_alias=True).keys()) == {
        "score",
        "rubric",
        "missingKeywords",
        "suggestions",
    }
    assert response.rubric[0].criterion == "impact"


def test_plan_models_accept_data():
    resume = sample_resume()
    task = PlanTask(
        id="plan30-1",
        title="Research competitor tools",
        description="Audit market",
        deliverable="Comparison brief",
        focusArea="market",
        links=[Link(title="Benchmarks", url="https://example.com/benchmarks")],
    )
    request = PlanRequest(resume=resume, goal="AI Product Lead", timeBudgetPerWeek=5)
    response = PlanResponse(
        plan30=[task],
        plan60=[],
        plan90=[],
        resources=[Link(title="Resource", url="https://product.example.com")],
    )

    assert request.time_budget_per_week == 5
    assert response.plan30[0].title == "Research competitor tools"
    assert response.resources[0].url == "https://product.example.com"


def test_linkedin_profile_models_accept_data():
    resume = sample_resume()
    request = LinkedInProfileRequest(resume=resume, locale="vi")
    response = LinkedInProfileResponse(
        profile={
            "headlineEn": {"text": "Product leader"},
            "headlineVi": {"text": "Quản lý sản phẩm"},
            "aboutEn": {"text": "English summary"},
            "aboutVi": {"text": "Tóm tắt tiếng Việt"},
            "experienceEn": [],
            "experienceVi": [],
            "skillsEn": ["Leadership"],
            "skillsVi": ["Lãnh đạo"],
        }
    )

    assert request.locale == "vi"
    profile = response.profile
    assert profile.headline_en.text.startswith("Product")
    assert profile.headlineVi.text
    assert profile.skillsVi == ["Lãnh đạo"]


def test_rewrite_models_accept_data():
    resume = sample_resume()
    request = RewriteRequest(section="summary", text="Building AI products.", targetRole="PM", locale="en")
    alternative = RewriteAlternative(
        id="alt-1",
        label="More impact",
        text="Drove AI launches that lifted engagement by 20%.",
        rationale="Highlights metric and ownership.",
    )
    response = RewriteResponse(alternatives=[alternative])

    assert request.section == "summary"
    assert response.alternatives[0].label == "More impact"
