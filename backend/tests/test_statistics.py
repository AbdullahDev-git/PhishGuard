"""Statistics endpoint tests."""


def test_statistics_empty_database(client):
    resp = client.get("/api/v1/statistics")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_analyzed"] == 0
    assert data["email_count"] == 0
    assert data["sms_count"] == 0
    assert data["safe_count"] == 0
    assert data["suspicious_count"] == 0
    assert data["risk_distribution"] == {"Low": 0, "Medium": 0, "High": 0}
    assert data["recent_activity"] == []


def test_statistics_after_predictions(client):
    client.post("/api/v1/analyze/email", json={"text": "Please find the report attached."})
    client.post("/api/v1/analyze/sms", json={"text": "Call me when you get this."})
    client.post("/api/v1/analyze/sms", json={"text": "WIN a free prize! Claim at bit.ly/x"})

    data = client.get("/api/v1/statistics").json()

    assert data["total_analyzed"] == 3
    assert data["email_count"] == 1
    assert data["sms_count"] == 2
    assert data["email_count"] + data["sms_count"] == data["total_analyzed"]
    assert data["safe_count"] + data["suspicious_count"] == data["total_analyzed"]
    assert sum(data["risk_distribution"].values()) == data["total_analyzed"]
    assert data["recent_24h"] == 3
    assert 1 <= len(data["recent_activity"]) <= 5
    assert data["message_content_stored"] is False

    # No message content may appear in statistics
    resp = client.get("/api/v1/statistics")
    assert "report attached" not in resp.text
    assert "bit.ly" not in resp.text
