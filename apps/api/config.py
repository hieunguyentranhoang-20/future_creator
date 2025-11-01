"""Configuration helpers for the API service."""

from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache


@dataclass(frozen=True)
class Settings:
    """Runtime configuration resolved from environment variables."""

    environment: str = os.getenv("APP_ENV", "development")
    stripe_secret: str | None = os.getenv("STRIPE_SECRET")
    posthog_key: str | None = os.getenv("POSTHOG_API_KEY")
    posthog_host: str = os.getenv("POSTHOG_HOST", "https://app.posthog.com")
    sentry_dsn: str | None = os.getenv("SENTRY_DSN")
    public_site_url: str = os.getenv("PUBLIC_SITE_URL", "http://localhost:3000")
    checkout_success_path: str = os.getenv("CHECKOUT_SUCCESS_PATH", "/billing/success")
    checkout_cancel_path: str = os.getenv("CHECKOUT_CANCEL_PATH", "/billing/cancel")

    @property
    def checkout_success_url(self) -> str:
        return f"{self.public_site_url.rstrip('/')}{self.checkout_success_path}"

    @property
    def checkout_cancel_url(self) -> str:
        return f"{self.public_site_url.rstrip('/')}{self.checkout_cancel_path}"


@lru_cache
def get_settings() -> Settings:
    """Return memoized settings instance."""

    return Settings()


settings = get_settings()
