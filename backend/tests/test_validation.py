"""Input validation tests: empty, malformed, oversized, invalid limits."""

import config


def test_empty_email_rejected(client):
    resp = client.post("/api/v1/analyze/email", json={"text": ""})
    assert resp.status_code == 422


def test_whitespace_email_rejected(client):
    resp = client.post("/api/v1/analyze/email", json={"text": "   \n\t  "})
    assert resp.status_code == 422


def test_missing_field_rejected(client):
    resp = client.post("/api/v1/analyze/email", json={})
    assert resp.status_code == 422


def test_non_string_input_rejected(client):
    resp = client.post("/api/v1/analyze/email", json={"text": 12345})
    assert resp.status_code == 422


def test_empty_sms_rejected(client):
    resp = client.post("/api/v1/analyze/sms", json={"text": ""})
    assert resp.status_code == 422


def test_oversized_email_rejected(client):
    too_long = "a" * (config.MAX_EMAIL_LENGTH + 1)
    resp = client.post("/api/v1/analyze/email", json={"text": too_long})
    assert resp.status_code == 422


def test_oversized_sms_rejected(client):
    too_long = "a" * (config.MAX_SMS_LENGTH + 1)
    resp = client.post("/api/v1/analyze/sms", json={"text": too_long})
    assert resp.status_code == 422


def test_long_but_valid_email_accepted(client):
    """Long messages under the cap must still be processed."""
    long_text = ("Please review the quarterly numbers attached. " * 100).strip()
    assert len(long_text) <= config.MAX_EMAIL_LENGTH
    resp = client.post("/api/v1/analyze/email", json={"text": long_text})
    assert resp.status_code == 200
    assert resp.json()["message_type"] == "email"


def test_history_limit_out_of_range_rejected(client):
    assert client.get("/api/v1/history?limit=0").status_code == 422
    assert (
        client.get(f"/api/v1/history?limit={config.HISTORY_MAX_LIMIT + 1}").status_code
        == 422
    )
    assert client.get("/api/v1/history?offset=-1").status_code == 422


def test_history_detail_missing_id_returns_404(client):
    resp = client.get("/api/v1/history/00000000-0000-0000-0000-000000000000")
    assert resp.status_code == 404
    assert "detail" in resp.json()


def test_delete_missing_id_returns_404(client):
    resp = client.delete("/api/v1/history/00000000-0000-0000-0000-000000000000")
    assert resp.status_code == 404
