"""
Core prediction pipeline: ML model output + rule-based indicators + risk rules.

Risk categorization rules (transparent and deterministic):

    malicious = model predicted the positive class
                ('Phishing Email' for email, 'spam' for SMS)
    n         = number of matched indicator categories

    High   : malicious AND (confidence >= 0.85 OR n >= 3)
    Medium : malicious AND not High          ->  OR  -> (safe AND n >= 3)
    Low    : otherwise

Confidence is the model's score in [0, 1]:
    - predict_proba models  -> class probability
    - LinearSVC            -> logistic transform of |decision margin|
                              (an uncalibrated score, NOT a probability)
"""

import logging
import uuid
from datetime import datetime, timezone

from scipy.special import expit

from services import indicator_service, model_loader

logger = logging.getLogger("phishguard.prediction")

MALICIOUS_LABELS = {
    "email": {"Phishing Email"},
    "sms": {"spam"},
}

CONFIDENCE_HIGH_THRESHOLD = 0.85
INDICATOR_HIGH_THRESHOLD = 3


def _confidence(model, X) -> float:
    """Confidence in [0, 1] for either proba- or margin-based models."""
    if hasattr(model, "predict_proba"):
        proba = model.predict_proba(X)[0]
        return float(max(proba))
    if hasattr(model, "decision_function"):
        margin = float(model.decision_function(X)[0])
        return float(expit(abs(margin)))  # sigmoid of |margin|
    return 0.5


def risk_level(
    modality: str, predicted_class: str, confidence: float, indicator_count: int
) -> str:
    """Apply the documented risk rules (see module docstring)."""
    malicious = predicted_class in MALICIOUS_LABELS[modality]
    if malicious and (
        confidence >= CONFIDENCE_HIGH_THRESHOLD
        or indicator_count >= INDICATOR_HIGH_THRESHOLD
    ):
        return "High"
    if malicious:
        return "Medium"
    if indicator_count >= INDICATOR_HIGH_THRESHOLD:
        return "Medium"
    return "Low"


def _explanation(
    message_type: str,
    predicted_class: str,
    confidence: float,
    risk: str,
    indicators: list[dict],
) -> str:
    n = len(indicators)
    indicator_part = (
        f"{n} rule-based signal{'s' if n != 1 else ''} detected "
        f"({', '.join(i['category'] for i in indicators)})"
        if n
        else "no rule-based signals detected"
    )
    return (
        f"The {message_type} model classified this message as "
        f"'{predicted_class}' with a confidence score of {confidence:.2f}. "
        f"Risk level '{risk}' is derived from that prediction combined with "
        f"{indicator_part}. Confidence is a statistical estimate, not a "
        f"guarantee of real-world safety; indicators are signals, not proof."
    )


def analyze(text: str, message_type: str) -> dict:
    """Run the full analysis pipeline for a single message.

    Raises ModelNotAvailableError (handled as HTTP 503) when the model
    artifacts are missing or corrupt.
    """
    if message_type not in ("email", "sms"):
        raise ValueError("message_type must be 'email' or 'sms'")

    artifact = model_loader.get_artifact(message_type)
    vectorizer, model = artifact["vectorizer"], artifact["model"]

    X = vectorizer.transform([text])
    predicted_class = str(model.predict(X)[0])
    confidence = round(_confidence(model, X), 4)

    indicators = indicator_service.analyze(text, message_type)

    risk = risk_level(message_type, predicted_class, confidence, len(indicators))

    processed_at = datetime.now(timezone.utc).isoformat()
    prediction_id = str(uuid.uuid4())

    return {
        "prediction_id": prediction_id,
        "message_type": message_type,
        "predicted_class": predicted_class,
        "risk_level": risk,
        "confidence": confidence,
        "explanation": _explanation(
            message_type, predicted_class, confidence, risk, indicators
        ),
        "indicators": indicators,
        "indicator_count": len(indicators),
        "processed_at": processed_at,
    }
