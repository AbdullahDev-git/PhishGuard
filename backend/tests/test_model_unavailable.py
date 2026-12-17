"""Behaviour when model artifacts are missing or unloadable."""

from pathlib import Path

import pytest


@pytest.fixture
def missing_email_model(monkeypatch):
    """Temporarily point the email model path at a non-existent file."""
    from services import model_loader

    monkeypatch.setitem(
        model_loader._MODALITY_PATHS, "email", Path("no_such_model_here.joblib")
    )
    model_loader.reset_cache()
    yield
    model_loader.reset_cache()


def test_analyze_returns_503_when_model_missing(client, missing_email_model):
    resp = client.post("/api/v1/analyze/email", json={"text": "Hello there"})
    assert resp.status_code == 503
    detail = resp.json()["detail"]
    assert "email" in detail.lower()
    # The error must tell the user how to fix it
    assert "train_email.py" in detail


def test_health_degraded_when_model_missing(client, missing_email_model):
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "degraded"
    assert data["models"]["email"]["available"] is False
    assert data["models"]["email"]["error"]
    # SMS model must remain unaffected (independent artifacts)
    assert data["models"]["sms"]["available"] is True
