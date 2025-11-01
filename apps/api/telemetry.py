"""Telemetry integrations (Sentry + PostHog)."""

from __future__ import annotations

import logging
from typing import Any

from .config import settings

logger = logging.getLogger(__name__)

try:  # Sentry is optional locally
    import sentry_sdk
    from sentry_sdk.integrations.fastapi import FastApiIntegration
except ImportError:  # pragma: no cover - optional dependency
    sentry_sdk = None  # type: ignore

try:  # PostHog is also optional
    from posthog import Posthog
except ImportError:  # pragma: no cover - optional dependency
    Posthog = None  # type: ignore


posthog_client: Posthog | None = None


def initialize_telemetry() -> None:
    """Eagerly configure telemetry providers if available."""

    global posthog_client

    if sentry_sdk and settings.sentry_dsn:
        sentry_sdk.init(
            dsn=settings.sentry_dsn,
            environment=settings.environment,
            integrations=[FastApiIntegration()],
            traces_sample_rate=0.05,
        )
        logger.info("Sentry telemetry enabled for environment=%s", settings.environment)

    if Posthog and settings.posthog_key:
        posthog_client = Posthog(
            api_key=settings.posthog_key,
            host=settings.posthog_host,
        )
        logger.info("PostHog telemetry enabled for host=%s", settings.posthog_host)


def capture_event(event: str, distinct_id: str, **properties: Any) -> None:
    """Capture a PostHog event safely."""

    if not posthog_client:
        return
    try:
        posthog_client.capture(distinct_id=distinct_id, event=event, properties=properties)
    except Exception as exc:  # pragma: no cover - defensive logging
        logger.debug("Failed to capture PostHog event %s: %s", event, exc)


def capture_exception(exc: Exception) -> None:
    """Forward exceptions to Sentry when configured."""

    if sentry_sdk is None:
        return
    sentry_sdk.capture_exception(exc)
