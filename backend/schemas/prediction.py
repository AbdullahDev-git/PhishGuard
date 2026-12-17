"""Pydantic schemas for prediction requests and responses."""

from typing import Literal

from pydantic import BaseModel, Field, field_validator

import config

MessageText = str


def _validate_text(value: str, max_length: int) -> str:
    if value is None:
        raise ValueError("Message must not be empty")
    stripped = value.strip()
    if not stripped:
        raise ValueError("Message must not be empty or whitespace-only")
    if len(value) > max_length:
        raise ValueError(
            f"Message exceeds the maximum allowed length of {max_length} characters "
            f"(got {len(value)})"
        )
    return stripped


class EmailAnalyzeIn(BaseModel):
    """Request body for POST /api/v1/analyze/email."""

    text: MessageText = Field(
        ...,
        description="The email message text to analyze.",
        examples=["Please verify your account within 24 hours."],
    )

    @field_validator("text")
    @classmethod
    def validate_text(cls, v: str) -> str:
        return _validate_text(v, config.MAX_EMAIL_LENGTH)


class SmsAnalyzeIn(BaseModel):
    """Request body for POST /api/v1/analyze/sms."""

    text: MessageText = Field(
        ...,
        description="The SMS message text to analyze.",
        examples=["Congratulations! You have won a gift card."],
    )

    @field_validator("text")
    @classmethod
    def validate_text(cls, v: str) -> str:
        return _validate_text(v, config.MAX_SMS_LENGTH)


class BatchAnalyzeIn(BaseModel):
    """Request body for POST /api/v1/analyze/batch."""

    message_type: Literal["email", "sms"] = Field(
        ...,
        description="Which model to use for every message in the batch.",
    )
    messages: list[str] = Field(
        ...,
        min_length=1,
        description="Messages to analyze (1 to MAX_BATCH_SIZE entries).",
    )

    @field_validator("messages")
    @classmethod
    def validate_messages(cls, v: list[str], info) -> list[str]:
        if not v:
            raise ValueError("At least one message is required")
        if len(v) > config.MAX_BATCH_SIZE:
            raise ValueError(
                f"Batch size exceeds the maximum of {config.MAX_BATCH_SIZE} messages "
                f"(got {len(v)})"
            )
        return v

    @field_validator("messages")
    @classmethod
    def validate_each_message(cls, v: list[str]) -> list[str]:
        # Length limit is validated per message after message_type is known;
        # here we only reject empties. The route applies the type-specific cap.
        cleaned = []
        for i, msg in enumerate(v):
            if not isinstance(msg, str) or not msg.strip():
                raise ValueError(f"Message at index {i} must not be empty")
            cleaned.append(msg)
        return cleaned


class IndicatorOut(BaseModel):
    """A single rule-based signal (a signal, NOT proof of maliciousness)."""

    category: str = Field(..., description="Indicator category key, e.g. 'urgency'")
    label: str = Field(..., description="Human-readable indicator name")
    detail: str = Field(..., description="What pattern was actually matched")
    matched: list[str] = Field(
        default_factory=list,
        description="Exact text excerpts that triggered the indicator "
                    "(used by the UI to highlight suspicious phrases)",
    )


class PredictionOut(BaseModel):
    """Consistent prediction response returned by every analyze endpoint."""

    prediction_id: str
    message_type: Literal["email", "sms"]
    predicted_class: str = Field(
        ..., description="Model output label (dataset labels: "
                         "'Safe Email'/'Phishing Email' or 'ham'/'spam')"
    )
    risk_level: Literal["Low", "Medium", "High"]
    confidence: float = Field(
        ..., description="Model confidence score in [0, 1]. A statistical "
                         "estimate, NOT a guarantee of real-world safety."
    )
    explanation: str = Field(..., description="Short plain-language explanation")
    indicators: list[IndicatorOut] = Field(
        default_factory=list,
        description="Rule-based signals detected in the text (signals, not proof)",
    )
    indicator_count: int
    processed_at: str = Field(..., description="UTC ISO-8601 processing timestamp")


class BatchPredictionOut(BaseModel):
    message_type: Literal["email", "sms"]
    count: int
    risk_counts: dict[str, int]
    results: list[PredictionOut]
