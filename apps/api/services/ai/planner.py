from __future__ import annotations

import os
from typing import List

from ...models.ai import Link, PlanRequest, PlanResponse, Task

DEFAULT_LOCALE = "en"


def has_api_key() -> bool:
    key = os.getenv("OPENAI_API_KEY", "")
    return bool(key and key.strip())


def generate_plan(payload: PlanRequest) -> PlanResponse:
    locale = payload.resume.locale or DEFAULT_LOCALE
    time_budget = payload.time_budget_per_week or 10

    if not has_api_key():
        return _stub_plan(locale)

    return _heuristic_plan(payload.goal, payload.resume.skills, time_budget, locale)


def _stub_plan(locale: str) -> PlanResponse:
    text = {
        "en": {
            "diagnose": "Audit resume and clarify target companies.",
            "deliver": "Ship portfolio updates with quantifiable wins.",
            "network": "Reach out to mentors for mock interviews.",
            "learn": "Tackle one focused course each week.",
        },
        "vi": {
            "diagnose": "Rà soát CV và xác định công ty mục tiêu.",
            "deliver": "Cập nhật portfolio với kết quả đo được.",
            "network": "Liên hệ mentor để luyện phỏng vấn thử.",
            "learn": "Hoàn thành một khóa học trọng tâm mỗi tuần.",
        },
    }
    messages = text.get(locale, text["en"])

    plan30 = [
        Task(title="Week 1-2", description=messages["diagnose"], deliverable="Target tracker doc"),
        Task(title="Week 3-4", description=messages["deliver"], deliverable="Revised resume v1.1"),
    ]
    plan60 = [
        Task(title="Week 5-6", description=messages["network"], deliverable="3 mentor sessions"),
        Task(title="Week 7-8", description=messages["learn"], deliverable="Course summary notes"),
    ]
    plan90 = [
        Task(title="Week 9-10", description=messages["deliver"], deliverable="Portfolio case study"),
        Task(title="Week 11-12", description=messages["network"], deliverable="Mock interview recap"),
    ]
    resources = [
        Link(title="Resume rubric worksheet", url="https://example.com/resume-rubric"),
        Link(title="Networking email template", url="https://example.com/network-template"),
    ]
    return PlanResponse(plan30=plan30, plan60=plan60, plan90=plan90, resources=resources)


def _heuristic_plan(goal: str, skills: List[str], time_budget: int, locale: str) -> PlanResponse:
    focus = _goal_focus(goal)
    time_bucket = "light" if time_budget <= 8 else "moderate" if time_budget <= 15 else "intensive"

    language = _messages(locale)

    plan30 = [
        Task(
            title=language["diagnose_title"],
            description=language["diagnose_desc"].format(goal=focus, time=time_bucket),
            deliverable=language["diagnose_deliverable"],
        ),
        Task(
            title=language["skill_title"],
            description=language["skill_desc"].format(skill=_top_skill_gap(skills)),
            deliverable=language["skill_deliverable"],
        ),
    ]
    plan60 = [
        Task(
            title=language["project_title"],
            description=language["project_desc"].format(goal=focus),
            deliverable=language["project_deliverable"],
        ),
        Task(
            title=language["network_title"],
            description=language["network_desc"],
            deliverable=language["network_deliverable"],
        ),
    ]
    plan90 = [
        Task(
            title=language["interview_title"],
            description=language["interview_desc"].format(goal=focus),
            deliverable=language["interview_deliverable"],
        ),
        Task(
            title=language["retro_title"],
            description=language["retro_desc"],
            deliverable=language["retro_deliverable"],
        ),
    ]

    resources = [
        Link(title=language["resource_rubric_title"], url="https://example.com/cv-rubric"),
        Link(title=language["resource_goal_title"], url="https://example.com/goal-roadmap"),
    ]

    return PlanResponse(plan30=plan30, plan60=plan60, plan90=plan90, resources=resources)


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


def _messages(locale: str) -> dict[str, str]:
    en = {
        "diagnose_title": "Define success metrics",
        "diagnose_desc": "Clarify the {goal} outcomes and map weekly milestones ({time} schedule).",
        "diagnose_deliverable": "Outcome brief & metric targets",
        "skill_title": "Close core skill gap",
        "skill_desc": "Complete a focused challenge using {skill} and document results.",
        "skill_deliverable": "Mini case study write-up",
        "project_title": "Ship portfolio proof",
        "project_desc": "Deliver one scoped project that proves {goal} capabilities.",
        "project_deliverable": "Live demo or repo link",
        "network_title": "Expand tailored network",
        "network_desc": "Reach out to 5 practitioners for role-specific feedback.",
        "network_deliverable": "Feedback notes & key insights",
        "interview_title": "Run mock interviews",
        "interview_desc": "Simulate {goal} interviews and calibrate answers.",
        "interview_deliverable": "Interview log with improvement areas",
        "retro_title": "Retrospective & adjust",
        "retro_desc": "Review progress, update plan, and prep final materials.",
        "retro_deliverable": "Finalized resume + action tracker",
        "resource_rubric_title": "ATS-ready resume checklist",
        "resource_goal_title": "90-day execution planner",
    }
    vi = {
        "diagnose_title": "Định nghĩa chỉ số thành công",
        "diagnose_desc": "Làm rõ kết quả cho mục tiêu {goal} và chia mốc theo tuần (lịch {time}).",
        "diagnose_deliverable": "Bản định nghĩa kết quả & KPI",
        "skill_title": "Bổ sung kỹ năng lõi",
        "skill_desc": "Hoàn thành thử thách xoay quanh {skill} và ghi lại kết quả.",
        "skill_deliverable": "Bản tóm tắt case study",
        "project_title": "Triển khai dự án minh chứng",
        "project_desc": "Giao một dự án thể hiện năng lực {goal}.",
        "project_deliverable": "Demo sản phẩm hoặc repo",
        "network_title": "Mở rộng mạng lưới chọn lọc",
        "network_desc": "Liên hệ 5 chuyên gia để xin phản hồi cho vị trí.",
        "network_deliverable": "Ghi chú buổi trao đổi",
        "interview_title": "Luyện phỏng vấn",
        "interview_desc": "Giả lập phỏng vấn {goal} và chuẩn hóa câu trả lời.",
        "interview_deliverable": "Log buổi phỏng vấn & điểm cải thiện",
        "retro_title": "Tổng kết & điều chỉnh",
        "retro_desc": "Đánh giá tiến độ, cập nhật kế hoạch, hoàn thiện hồ sơ.",
        "retro_deliverable": "CV hoàn chỉnh + bảng hành động",
        "resource_rubric_title": "Checklist CV chuẩn ATS",
        "resource_goal_title": "Kế hoạch 90 ngày chi tiết",
    }
    return vi if locale == "vi" else en


def _top_skill_gap(skills: List[str]) -> str:
    if not skills:
        return "storytelling"
    normalized = {skill.lower() for skill in skills}
    for candidate in ["python", "sql", "ux research", "roadmapping"]:
        if candidate not in normalized:
            return candidate
    return next(iter(normalized))
