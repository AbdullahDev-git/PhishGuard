"""Prediction history tests: insert, retrieve, paginate, delete."""


def _create_prediction(client, text="Hello, is the meeting still on?"):
    resp = client.post("/api/v1/analyze/email", json={"text": text})
    assert resp.status_code == 200
    return resp.json()["prediction_id"]


def test_history_insert_and_retrieve(client):
    prediction_id = _create_prediction(client)

    resp = client.get("/api/v1/history")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 1
    assert len(data["items"]) == 1
    item = data["items"][0]
    assert item["prediction_id"] == prediction_id
    assert item["message_type"] == "email"
    assert item["risk_level"] in ("Low", "Medium", "High")
    assert 0.0 <= item["confidence"] <= 1.0


def test_history_detail_does_not_leak_content_by_default(client):
    """Message text must NOT be stored unless explicitly enabled."""
    prediction_id = _create_prediction(client, text="Secret internal message body")

    resp = client.get(f"/api/v1/history/{prediction_id}")
    assert resp.status_code == 200
    data = resp.json()
    assert data["message_content"] is None
    assert data["content_stored"] is False
    assert "Secret internal message body" not in resp.text
    assert isinstance(data["indicators"], list)


def test_history_pagination(client):
    for i in range(3):
        _create_prediction(client, text=f"Message number {i}")

    page1 = client.get("/api/v1/history?limit=2&offset=0").json()
    page2 = client.get("/api/v1/history?limit=2&offset=2").json()

    assert page1["total"] == 3
    assert len(page1["items"]) == 2
    assert len(page2["items"]) == 1
    ids1 = {i["prediction_id"] for i in page1["items"]}
    ids2 = {i["prediction_id"] for i in page2["items"]}
    assert not ids1 & ids2  # no overlap between pages


def test_history_delete(client):
    prediction_id = _create_prediction(client)

    resp = client.delete(f"/api/v1/history/{prediction_id}")
    assert resp.status_code == 200
    assert resp.json()["deleted"] is True

    assert client.get(f"/api/v1/history/{prediction_id}").status_code == 404
    assert client.get("/api/v1/history").json()["total"] == 0

    # Deleting again must 404
    assert client.delete(f"/api/v1/history/{prediction_id}").status_code == 404
