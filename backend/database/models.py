"""Database schema for PhishGuard prediction history."""

DDL_STATEMENTS = [
    """
    CREATE TABLE IF NOT EXISTS predictions (
        id              TEXT PRIMARY KEY,
        message_type    TEXT NOT NULL CHECK (message_type IN ('email', 'sms')),
        predicted_label TEXT NOT NULL,
        risk_level      TEXT NOT NULL CHECK (risk_level IN ('Low', 'Medium', 'High')),
        confidence      REAL NOT NULL CHECK (confidence >= 0.0 AND confidence <= 1.0),
        indicator_count INTEGER NOT NULL DEFAULT 0,
        indicators_json TEXT NOT NULL DEFAULT '[]',
        message_content TEXT,
        created_at      TEXT NOT NULL
    )
    """,
    "CREATE INDEX IF NOT EXISTS idx_predictions_created_at ON predictions (created_at DESC)",
    "CREATE INDEX IF NOT EXISTS idx_predictions_message_type ON predictions (message_type)",
]

# Columns returned to API clients (message_content excluded by default:
# it may contain personal information). The boolean expression below lets
# clients know whether content was stored without exposing it.
SAFE_COLUMNS = (
    "id, message_type, predicted_label, risk_level, confidence, "
    "indicator_count, indicators_json, created_at, "
    "(message_content IS NOT NULL) AS content_stored"
)


def row_to_history_item(row) -> dict:
    keys = row.keys()
    if "content_stored" in keys:
        stored = bool(row["content_stored"])
    elif "message_content" in keys:
        stored = row["message_content"] is not None
    else:
        stored = False

    return {
        "prediction_id": row["id"],
        "message_type": row["message_type"],
        "predicted_label": row["predicted_label"],
        "risk_level": row["risk_level"],
        "confidence": round(float(row["confidence"]), 4),
        "indicator_count": int(row["indicator_count"]),
        "created_at": row["created_at"],
        "content_stored": stored,
    }
