"""Billing endpoints and Stripe checkout stub."""

from __future__ import annotations

import secrets

from fastapi import APIRouter, HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field

from ..config import settings
from ..telemetry import capture_event, capture_exception

try:  # Lazy import so the endpoint still works without stripe installed
    import stripe
except ImportError:  # pragma: no cover - local dev without stripe dependency
    stripe = None  # type: ignore


router = APIRouter(prefix="/api/billing", tags=["billing"])


class CheckoutRequest(BaseModel):
    """Input payload when a user initiates checkout."""

    plan_id: str = Field(default="pro-monthly", alias="planId", description="Identifier of the plan to purchase.")
    customer_email: str | None = Field(
        default=None,
        alias="customerEmail",
        description="Optional customer email for Stripe prefill.",
    )
    success_url: str | None = Field(default=None, alias="successUrl", description="Override for success redirect URL.")
    cancel_url: str | None = Field(default=None, alias="cancelUrl", description="Override for cancel redirect URL.")

    model_config = ConfigDict(populate_by_name=True)


class CheckoutResponse(BaseModel):
    """Response returned when checkout is initiated."""

    checkout_url: str = Field(alias="checkoutUrl", description="URL to redirect the user to complete payment.")
    live_mode: bool = Field(alias="liveMode", description="Indicates whether the session is in live mode.")
    message: str | None = Field(default=None, description="Debug or informational message.")

    model_config = ConfigDict(populate_by_name=True)


def _build_stub_url(plan_id: str) -> str:
    token = secrets.token_urlsafe(12)
    return f"https://checkout.example.com/mock/{plan_id}?token={token}"


def _stripe_available() -> bool:
    return settings.stripe_secret is not None and stripe is not None


@router.post("/checkout", response_model=CheckoutResponse)
async def checkout(request: CheckoutRequest, response: Response) -> CheckoutResponse:
    """Create a checkout session or return a stub URL when Stripe is unavailable."""

    response.headers["Cache-Control"] = "no-store"
    distinct_id = request.customer_email or "anonymous"

    if not _stripe_available():
        fake_url = _build_stub_url(request.plan_id)
        capture_event(
            "billing_checkout_stubbed",
            distinct_id,
            plan_id=request.plan_id,
            has_stripe_secret=False,
        )
        return CheckoutResponse(
            checkout_url=fake_url,
            live_mode=False,
            message="Stripe secret missing; returning stub checkout URL.",
        )

    assert stripe is not None  # for type-checkers

    stripe.api_key = settings.stripe_secret

    success_url = request.success_url or settings.checkout_success_url
    cancel_url = request.cancel_url or settings.checkout_cancel_url

    try:
        session = stripe.checkout.Session.create(
            mode="subscription",
            success_url=success_url,
            cancel_url=cancel_url,
            line_items=[
                {
                    "price": request.plan_id,
                    "quantity": 1,
                }
            ],
            customer_email=request.customer_email,
            metadata={
                "plan_id": request.plan_id,
                "environment": settings.environment,
            },
        )
        capture_event(
            "billing_checkout_created",
            distinct_id,
            plan_id=request.plan_id,
            live_mode=session.livemode,
        )
        return CheckoutResponse(
            checkout_url=session.url,
            live_mode=bool(getattr(session, "livemode", False)),
            message="Stripe checkout session created.",
        )
    except Exception as exc:  # pragma: no cover - relies on Stripe responses
        capture_exception(exc)
        raise HTTPException(
            status_code=502,
            detail="Unable to create Stripe checkout session at this time.",
        ) from exc
