"""Batch analysis endpoint tests."""

import config


def test_batch_valid(client):
    payload = {
        "message_type": "sms",
        "messages": [
            "Dinner at 7pm?",
            "Congratulations! You won a prize, claim it now at bit.ly/x",
            "See you tomorrow",
        ],
    }
    resp = client.post("/api/v1/analyze/batch", json=payload)
    assert resp.status_code == 200
    data = resp.json()

    assert data["message_type"] == "sms"
    assert data["count"] == 3
    assert len(data["results"]) == 3
    assert sum(data["risk_counts"].values()) == 3
    for item in data["results"]:
        assert item["message_type"] == "sms"
        assert item["prediction_id"]


def test_batch_results_recorded_in_history(client):
    payload = {"message_type": "email", "messages": ["Hello there", "Quarterly report attached"]}
    resp = client.post("/api/v1/analyze/batch", json=payload)
    assert resp.status_code == 200

    ids = {r["prediction_id"] for r in resp.json()["results"]}
    hist = client.get("/api/v1/history?limit=100").json()
    hist_ids = {i["prediction_id"] for i in hist["items"]}
    assert ids.issubset(hist_ids)


def test_batch_empty_list_rejected(client):
    resp = client.post(
        "/api/v1/analyze/batch", json={"message_type": "sms", "messages": []}
    )
    assert resp.status_code == 422


def test_batch_invalid_message_type_rejected(client):
    resp = client.post(
        "/api/v1/analyze/batch",
        json={"message_type": "voice-mail", "messages": ["hi"]},
    )
    assert resp.status_code == 422


def test_batch_over_size_limit_rejected(client):
    messages = ["msg"] * (config.MAX_BATCH_SIZE + 1)
    resp = client.post(
        "/api/v1/analyze/batch", json={"message_type": "email", "messages": messages}
    )
    assert resp.status_code == 422


def test_batch_empty_message_rejected(client):
    resp = client.post(
        "/api/v1/analyze/batch",
        json={"message_type": "email", "messages": ["fine", "   "]},
    )
    assert resp.status_code == 422
