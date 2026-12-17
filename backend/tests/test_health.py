"""Tests for GET / and GET /health."""


def test_root_returns_api_info(client):
    resp = client.get("/")
    assert resp.status_code == 200
    data = resp.json()
    assert data["name"] == "PhishGuard API"
    assert data["status"] == "running"
    assert data["docs_url"] == "/docs"


def test_health_reports_models_and_database(client):
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()

    assert data["status"] in ("ok", "degraded")
    assert data["database"] == "ok"
    assert "email" in data["models"]
    assert "sms" in data["models"]

    for modality in ("email", "sms"):
        entry = data["models"][modality]
        assert isinstance(entry["available"], bool)
        assert isinstance(entry["loaded"], bool)

    # Trained models must be present for this project to be healthy
    assert data["models"]["email"]["available"] is True
    assert data["models"]["sms"]["available"] is True
    assert data["status"] == "ok"
