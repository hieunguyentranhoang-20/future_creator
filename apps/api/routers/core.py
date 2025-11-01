"""Core system routes (health, stubs)."""

from __future__ import annotations

from fastapi import APIRouter

router = APIRouter()


@router.get("/health", tags=["system"])
async def health() -> dict[str, str]:
    """Basic health probe."""

    return {"status": "ok", "service": "future-creator-api"}


@router.get("/api/ai/stub", tags=["ai"])
async def ai_stub() -> dict[str, str]:
    """Placeholder AI endpoint until the real pipeline is wired up."""

    return {"status": "ready", "message": "AI services are not yet implemented."}
