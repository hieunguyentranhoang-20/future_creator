"""Basic smoke tests for the API service."""

from __future__ import annotations

from pytest import MonkeyPatch

from fastapi.testclient import TestClient

from apps.api.main import app


client = TestClient(app)


def _unset_stripe(monkeypatch: MonkeyPatch) -> None:
    monkeypatch.delenv("STRIPE_SECRET", raising=False)


def test_health_endpoint() -> None:
    response = client.get("/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload.get("status") == "ok"
    assert payload.get("service") == "future-creator-api"


def test_ai_stub_endpoint() -> None:
    response = client.get("/api/ai/stub")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ready"
    assert "not yet implemented" in payload["message"].lower()


def test_checkout_stub_returns_fake_url(monkeypatch: MonkeyPatch) -> None:
    _unset_stripe(monkeypatch)
    response = client.post("/api/billing/checkout", json={"plan_id": "plan_pro"})
    assert response.status_code == 200
    payload = response.json()
    assert payload["live_mode"] is False
    assert payload["checkout_url"].startswith("https://checkout.example.com/mock/")
    assert "stub" in payload["message"].lower()
    assert response.headers.get("Cache-Control") == "no-store"


def test_checkout_uses_override_urls(monkeypatch: MonkeyPatch) -> None:
    _unset_stripe(monkeypatch)
    payload = {
        "plan_id": "plan_custom",
        "success_url": "https://app.test/success",
        "cancel_url": "https://app.test/cancel",
    }
    response = client.post("/api/billing/checkout", json=payload)
    assert response.status_code == 200
    body = response.json()
    assert "plan_custom" in body["checkout_url"]
