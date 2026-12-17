"""Common Pydantic schemas: health, history, statistics, API info."""

from typing import Literal

from pydantic import BaseModel, Field


class ApiInfoOut(BaseModel):
    name: str
    version: str
    description: str
    status: str
    docs_url: str


class ModelStatus(BaseModel):
    available: bool = Field(..., description="Model file exists on disk")
    loaded: bool = Field(..., description="Model currently loaded in memory")
    algorithm: str | None = None
    error: str | None = None


class HealthOut(BaseModel):
    status: Literal["ok", "degraded"]
    version: str
    database: str
    models: dict[str, ModelStatus]
    message: str


class HistoryItemOut(BaseModel):
    prediction_id: str
    message_type: str
    predicted_label: str
    risk_level: str
    confidence: float
    indicator_count: int
    created_at: str
    content_stored: bool = Field(
        ..., description="Whether full message text was stored (privacy setting)"
    )


class HistoryPageOut(BaseModel):
    total: int
    limit: int
    offset: int
    items: list[HistoryItemOut]


class HistoryDetailOut(HistoryItemOut):
    indicators: list[str] = Field(
        ..., description="Indicator categories recorded for this prediction"
    )
    message_content: str | None = Field(
        None,
        description="Full message text — only present when "
                    "PHISHGUARD_STORE_MESSAGE_CONTENT=true",
    )


class DeleteOut(BaseModel):
    deleted: bool
    prediction_id: str


class StatisticsOut(BaseModel):
    total_analyzed: int
    email_count: int
    sms_count: int
    safe_count: int = Field(..., description="Predicted safe/ham messages")
    suspicious_count: int = Field(
        ..., description="Predicted phishing/spam messages"
    )
    risk_distribution: dict[str, int]
    recent_24h: int
    recent_activity: list[HistoryItemOut]
    message_content_stored: bool
