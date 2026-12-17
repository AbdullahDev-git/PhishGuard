"""Tests for email and SMS prediction endpoints."""

PHISHING_EMAIL = (
    "URGENT: Your account will be suspended within 24 hours. "
    "Verify your password immediately at http://192.168.1.1/login "
    "or legal action will be taken against you."
)

NORMAL_EMAIL = (
    "Hi team, the quarterly report is ready. "
    "Please review the attached document before our meeting on Friday. "
    "Thanks, Sarah"
)

SPAM_SMS = "Congratulations! You have won a $1000 gift card. Claim your prize now at bit.ly/free-prize"

NORMAL_SMS = "Hey, running 10 minutes late. Order me a coffee please."


def _assert_prediction_shape(data, message_type):
    required = {
        "prediction_id",
        "message_type",
        "predicted_class",
        "risk_level",
        "confidence",
        "explanation",
        "indicators",
        "indicator_count",
        "processed_at",
    }
    assert required.issubset(data.keys())
    assert data["message_type"] == message_type
    assert data["risk_level"] in ("Low", "Medium", "High")
    assert 0.0 <= data["confidence"] <= 1.0
    assert isinstance(data["indicators"], list)
    assert data["indicator_count"] == len(data["indicators"])
    assert data["explanation"]
    assert data["processed_at"].startswith("20")  # ISO date
    assert data["indicators"] == [] or all(
        {"category", "label", "detail"} <= set(i.keys()) for i in data["indicators"]
    )


def test_email_prediction_structure(client):
    resp = client.post("/api/v1/analyze/email", json={"text": NORMAL_EMAIL})
    assert resp.status_code == 200
    data = resp.json()
    _assert_prediction_shape(data, "email")
    assert data["predicted_class"] in ("Safe Email", "Phishing Email")


def test_email_phishing_example_detected(client):
    resp = client.post("/api/v1/analyze/email", json={"text": PHISHING_EMAIL})
    assert resp.status_code == 200
    data = resp.json()
    assert data["predicted_class"] == "Phishing Email"
    # Multiple independent signals must be flagged on this message
    categories = [i["category"] for i in data["indicators"]]
    assert "urgency" in categories
    assert data["indicator_count"] >= 2
    assert data["risk_level"] in ("Medium", "High")


def test_email_benign_example_low_risk(client):
    resp = client.post("/api/v1/analyze/email", json={"text": NORMAL_EMAIL})
    assert resp.status_code == 200
    data = resp.json()
    assert data["predicted_class"] == "Safe Email"
    # A single incidental signal (e.g. mentioning an attachment) must NOT
    # escalate a benign message: indicators alone never classify.
    assert data["indicator_count"] <= 1
    assert data["risk_level"] == "Low"


def test_sms_prediction_structure(client):
    resp = client.post("/api/v1/analyze/sms", json={"text": NORMAL_SMS})
    assert resp.status_code == 200
    data = resp.json()
    _assert_prediction_shape(data, "sms")
    assert data["predicted_class"] in ("ham", "spam")


def test_sms_spam_example_detected(client):
    resp = client.post("/api/v1/analyze/sms", json={"text": SPAM_SMS})
    assert resp.status_code == 200
    data = resp.json()
    assert data["predicted_class"] == "spam"
    assert data["risk_level"] in ("Medium", "High")


def test_indicators_are_separate_from_model_output(client):
    """Rule-based indicators must be reported independently of ML output."""
    resp = client.post("/api/v1/analyze/email", json={"text": PHISHING_EMAIL})
    data = resp.json()
    assert "predicted_class" in data
    assert isinstance(data["indicators"], list)
    # explanation must not claim proof/guarantee language
    assert "not a guarantee" in data["explanation"]
    assert "signals, not proof" in data["explanation"]


def test_prediction_is_recorded_in_history(client):
    resp = client.post("/api/v1/analyze/email", json={"text": NORMAL_EMAIL})
    prediction_id = resp.json()["prediction_id"]

    hist = client.get("/api/v1/history").json()
    assert hist["total"] >= 1
    assert any(i["prediction_id"] == prediction_id for i in hist["items"])
