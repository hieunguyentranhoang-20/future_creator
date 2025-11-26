"""30/60/90 planner helper."""

from __future__ import annotations

import json
import logging
import os
from functools import lru_cache
from typing import List

try:
    from openai import OpenAI, OpenAIError
except ImportError:  # pragma: no cover - optional dependency
    OpenAI = None  # type: ignore

    class OpenAIError(RuntimeError):  # type: ignore
        pass

from pydantic import ValidationError

from ...models.ai import Link, PlanRequest, PlanResponse, PlanTask
from .exceptions import LLMUnavailableError
from .utils import (
    AISettings,
    get_ai_settings,
    has_llm_api_key,
    redact_pii,
    resume_context,
)

logger = logging.getLogger(__name__)


def generate_plan(payload: PlanRequest, settings: AISettings | None = None) -> PlanResponse:
    """Generate a structured 30/60/90 plan with JSON-mode completions."""

    settings = settings or get_ai_settings()

    if not has_llm_api_key():
        return _fallback_plan(payload)

    messages = _plan_messages(payload)
    try:
        raw = _complete_json(messages, settings)
        return PlanResponse.model_validate_json(raw)
    except ValidationError:
        raise
    except (OpenAIError, RuntimeError) as exc:  # pragma: no cover - provider failures
        logger.warning("Planner fallback triggered: %s", exc)
        return _fallback_plan(payload)


def _plan_messages(payload: PlanRequest) -> list[dict[str, str]]:
    schema_hint = json.dumps(
        {
            "plan30": [
                {
                    "id": "string identifier",
                    "title": "string",
                    "description": "string",
                    "deliverable": "string",
                    "estimateHours": 4,
                    "focusArea": "diagnose|skill|network|project|learn|interview",
                    "links": [{"title": "string", "url": "https://example.com"}],
                }
            ],
            "plan60": [
                {
                    "id": "string",
                    "title": "string",
                    "description": "string",
                    "deliverable": "string",
                    "estimateHours": 6,
                    "focusArea": "string",
                    "links": [{"title": "string", "url": "https://example.com"}],
                }
            ],
            "plan90": [
                {
                    "id": "string",
                    "title": "string",
                    "description": "string",
                    "deliverable": "string",
                    "estimateHours": 8,
                    "focusArea": "string",
                    "links": [{"title": "string", "url": "https://example.com"}],
                }
            ],
            "resources": [{"title": "string", "url": "https://example.com"}],
        },
        indent=2,
    )
    system = (
        "You are a pragmatic Future Creator career coach. Craft 30/60/90 day plans with concrete, "
        "safe tasks and realistic workloads. Keep each block to 2-5 tasks, weave networking + skill "
        "work throughout, and respect the user's time budget."
    )
    time_budget = payload.time_budget_per_week or 10
    user = "\n".join(
        [
            f"Goal: {redact_pii(payload.goal)}",
            f"Time budget per week (hours): {time_budget}",
            "Resume snapshot (PII redacted):",
            resume_context(payload.resume),
            "Guidelines:",
            "- plan30 = quick wins + diagnostics.",
            "- plan60 = delivery work (portfolio, applications, networking).",
            "- plan90 = deeper proof (OSS, capstone, interviews).",
            "- Include focusArea per task (diagnose, skill, project, network, interview, learn).",
            "- Each task needs title, description, deliverable, optional estimateHours, optional links.",
            "- Provide at most 3 curated resource links overall.",
            "Respond ONLY with JSON shaped like:",
            schema_hint,
        ]
    )
    return [
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ]


@lru_cache(maxsize=1)
def _client() -> OpenAI:
    if OpenAI is None:
        raise LLMUnavailableError("openai package is not installed")
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise LLMUnavailableError("OPENAI_API_KEY is not configured")
    return OpenAI(api_key=api_key)


def _complete_json(messages: list[dict[str, str]], settings: AISettings) -> str:
    response = _client().chat.completions.create(
        model=settings.model,
        temperature=settings.temperature,
        response_format={"type": "json_object"},
        messages=messages,
    )
    content = response.choices[0].message.content
    if not content:
        raise RuntimeError("Empty completion from planner model")
    return content


def _fallback_plan(payload: PlanRequest) -> PlanResponse:
    locale = payload.resume.locale or "en"
    time_budget = payload.time_budget_per_week or 10
    time_label = "light" if time_budget <= 8 else "balanced" if time_budget <= 15 else "intensive"

    language = _messages(locale)
    skill_gap = _top_skill_gap(payload.resume.skills)
    goal = _goal_focus(payload.goal)

    def task(prefix: str, idx: int, **kwargs) -> PlanTask:
        task_id = f"{prefix}-{idx}"
        return PlanTask(
            id=task_id,
            estimateHours=min(kwargs.pop("estimateHours", time_budget), 8),
            **kwargs,
        )

    plan30 = [
        task(
            "plan30",
            1,
            title=language["diagnose_title"],
            description=language["diagnose_desc"].format(goal=goal, load=time_label),
            deliverable=language["diagnose_deliverable"],
            focusArea="diagnose",
            links=[Link(title=language["resource_rubric_title"], url="https://futurecreator.ai/rubric")],
            estimateHours=min(time_budget, 5),
        ),
        task(
            "plan30",
            2,
            title=language["skill_title"],
            description=language["skill_desc"].format(skill=skill_gap),
            deliverable=language["skill_deliverable"],
            focusArea="skill",
            links=[Link(title=language["resource_skill_title"], url="https://futurecreator.ai/skill-playbook")],
            estimateHours=min(time_budget, 8),
        ),
    ]
    plan60 = [
        task(
            "plan60",
            1,
            title=language["project_title"],
            description=language["project_desc"].format(goal=goal),
            deliverable=language["project_deliverable"],
            focusArea="project",
            links=[Link(title=language["resource_project_title"], url="https://futurecreator.ai/project-brief")],
            estimateHours=min(time_budget + 2, 12),
        ),
        task(
            "plan60",
            2,
            title=language["network_title"],
            description=language["network_desc"],
            deliverable=language["network_deliverable"],
            focusArea="network",
            links=[Link(title=language["resource_network_title"], url="https://futurecreator.ai/networking-kit")],
            estimateHours=min(time_budget, 5),
        ),
    ]
    plan90 = [
        task(
            "plan90",
            1,
            title=language["interview_title"],
            description=language["interview_desc"].format(goal=goal),
            deliverable=language["interview_deliverable"],
            focusArea="interview",
            links=[Link(title=language["resource_interview_title"], url="https://futurecreator.ai/interview-log")],
            estimateHours=min(time_budget, 6),
        ),
        task(
            "plan90",
            2,
            title=language["retro_title"],
            description=language["retro_desc"],
            deliverable=language["retro_deliverable"],
            focusArea="retro",
            links=[Link(title=language["resource_goal_title"], url="https://futurecreator.ai/retro")],
            estimateHours=min(time_budget, 4),
        ),
    ]

    resources = [
        Link(title=language["resource_rubric_title"], url="https://futurecreator.ai/rubric"),
        Link(title=language["resource_goal_title"], url="https://futurecreator.ai/goal-roadmap"),
        Link(title=language["resource_project_title"], url="https://futurecreator.ai/case-library"),
    ]

    return PlanResponse(plan30=plan30, plan60=plan60, plan90=plan90, resources=resources[:3])


def _has_api_key() -> bool:
    return has_llm_api_key()


def _messages(locale: str) -> dict[str, str]:
    en = {
        "diagnose_title": "Define success metrics",
        "diagnose_desc": "Clarify {goal} KPIs and map milestones for a {load} schedule.",
        "diagnose_deliverable": "Outcome brief & KPI tracker",
        "skill_title": "Close core skill gap",
        "skill_desc": "Complete a focused challenge covering {skill} with documented learnings.",
        "skill_deliverable": "Mini case study write-up",
        "project_title": "Ship proof-of-work",
        "project_desc": "Deliver one scoped project proving {goal} capabilities.",
        "project_deliverable": "Live demo or repo link",
        "network_title": "Expand expert network",
        "network_desc": "Reach out to 5 practitioners for feedback + referrals.",
        "network_deliverable": "Feedback notes & contact log",
        "interview_title": "Run mock interviews",
        "interview_desc": "Simulate {goal} interviews and calibrate answers.",
        "interview_deliverable": "Interview log & improvement list",
        "retro_title": "Retrospective & adjustments",
        "retro_desc": "Review progress, refine materials, prep final outreach.",
        "retro_deliverable": "Updated resume + outreach tracker",
        "resource_rubric_title": "ATS-ready resume checklist",
        "resource_goal_title": "Goal-aligned learning hub",
        "resource_skill_title": "Skill sprint template",
        "resource_project_title": "Portfolio project planner",
        "resource_network_title": "Networking email kit",
        "resource_interview_title": "Mock interview log",
    }
    vi = {
        "diagnose_title": "Định nghĩa KPI thành công",
        "diagnose_desc": "Làm rõ KPI cho mục tiêu {goal} và chia mốc theo lịch {load}.",
        "diagnose_deliverable": "Bản KPI & tracker",
        "skill_title": "Bổ sung kỹ năng lõi",
        "skill_desc": "Hoàn thành thử thách về {skill} và ghi lại kết quả.",
        "skill_deliverable": "Tóm tắt case study",
        "project_title": "Triển khai dự án minh chứng",
        "project_desc": "Thực hiện dự án chứng minh năng lực {goal}.",
        "project_deliverable": "Demo sản phẩm hoặc repo",
        "network_title": "Mở rộng mạng lưới chọn lọc",
        "network_desc": "Liên hệ 5 chuyên gia để xin phản hồi hoặc referral.",
        "network_deliverable": "Ghi chú & danh sách liên hệ",
        "interview_title": "Luyện phỏng vấn",
        "interview_desc": "Giả lập phỏng vấn {goal} và chuẩn hóa câu trả lời.",
        "interview_deliverable": "Log buổi phỏng vấn & điểm cải thiện",
        "retro_title": "Tổng kết & điều chỉnh",
        "retro_desc": "Đánh giá tiến độ, cập nhật kế hoạch và hồ sơ.",
        "retro_deliverable": "CV hoàn chỉnh + checklist hành động",
        "resource_rubric_title": "Checklist CV chuẩn ATS",
        "resource_goal_title": "Kế hoạch 90 ngày chi tiết",
        "resource_skill_title": "Mẫu luyện kỹ năng",
        "resource_project_title": "Kế hoạch dự án portfolio",
        "resource_network_title": "Bộ email networking",
        "resource_interview_title": "Log luyện phỏng vấn",
    }
    return vi if locale == "vi" else en


def _goal_focus(goal: str) -> str:
    lowered = goal.lower()
    if "data" in lowered:
        return "data"
    if "product" in lowered:
        return "product"
    if "design" in lowered:
        return "design"
    if "ml" in lowered or "ai" in lowered:
        return "ml"
    return "software"


def _top_skill_gap(skills: List[str]) -> str:
    if not skills:
        return "storytelling"
    normalized = {skill.lower() for skill in skills}
    for candidate in ["python", "sql", "ux research", "roadmapping"]:
        if candidate not in normalized:
            return candidate
    return next(iter(normalized))
