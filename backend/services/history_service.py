"""
Prediction history persistence (SQLite) and statistics aggregation.

Privacy:
- Full message text is stored ONLY when config.STORE_MESSAGE_CONTENT is true.
- By default only metadata is stored (id, type, label, risk, confidence,
  indicator categories, timestamp).
- All queries are parameterized (no string-built SQL values).
"""

import json
import logging
from datetime import datetime, timedelta, timezone

import config
from database.connection import get_connection
from database.models import SAFE_COLUMNS, row_to_history_item

logger = logging.getLogger("phishguard.history")

SAFE_LABELS = {"Safe Email", "ham"}


def save_prediction(result: dict, message_content: str | None = None) -> None:
    """Persist one prediction result. Stores content only if configured."""
    content = message_content if config.STORE_MESSAGE_CONTENT else None
    indicators_json = json.dumps(
        [i["category"] for i in result.get("indicators", [])]
    )

    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO predictions
                (id, message_type, predicted_label, risk_level, confidence,
                 indicator_count, indicators_json, message_content, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                result["prediction_id"],
                result["message_type"],
                result["predicted_class"],
                result["risk_level"],
                float(result["confidence"]),
                int(result["indicator_count"]),
                indicators_json,
                content,
                result["processed_at"],
            ),
        )


def list_predictions(limit: int, offset: int) -> tuple[int, list[dict]]:
    """Return (total_count, page_of_items) ordered newest-first."""
    with get_connection() as conn:
        total = conn.execute("SELECT COUNT(*) AS c FROM predictions").fetchone()["c"]
        rows = conn.execute(
            f"SELECT {SAFE_COLUMNS} FROM predictions "
            "ORDER BY created_at DESC, rowid DESC LIMIT ? OFFSET ?",
            (limit, offset),
        ).fetchall()
    return total, [row_to_history_item(r) for r in rows]


def get_prediction(prediction_id: str) -> dict | None:
    """Return full detail for one prediction (including content if stored)."""
    with get_connection() as conn:
        row = conn.execute(
            f"SELECT {SAFE_COLUMNS}, message_content "
            "FROM predictions WHERE id = ?",
            (prediction_id,),
        ).fetchone()
    if row is None:
        return None

    item = row_to_history_item(row)
    item["indicators"] = json.loads(row["indicators_json"] or "[]")
    item["message_content"] = row["message_content"]
    return item


def delete_prediction(prediction_id: str) -> bool:
    with get_connection() as conn:
        cursor = conn.execute("DELETE FROM predictions WHERE id = ?", (prediction_id,))
        return cursor.rowcount > 0


def get_statistics() -> dict:
    """Aggregate application statistics (no message content exposed)."""
    with get_connection() as conn:
        totals = conn.execute(
            """
            SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN message_type = 'email' THEN 1 ELSE 0 END) AS emails,
                SUM(CASE WHEN message_type = 'sms' THEN 1 ELSE 0 END) AS sms,
                SUM(CASE WHEN predicted_label IN ('Safe Email', 'ham')
                         THEN 1 ELSE 0 END) AS safe,
                SUM(CASE WHEN predicted_label IN ('Safe Email', 'ham')
                         THEN 0 ELSE 1 END) AS suspicious
            FROM predictions
            """
        ).fetchone()

        risk_rows = conn.execute(
            "SELECT risk_level, COUNT(*) AS c FROM predictions GROUP BY risk_level"
        ).fetchall()

        cutoff = (datetime.now(timezone.utc) - timedelta(hours=24)).isoformat()
        recent_24h = conn.execute(
            "SELECT COUNT(*) AS c FROM predictions WHERE created_at >= ?",
            (cutoff,),
        ).fetchone()["c"]

        recent_rows = conn.execute(
            f"SELECT {SAFE_COLUMNS} FROM predictions "
            "ORDER BY created_at DESC, rowid DESC LIMIT 5"
        ).fetchall()

    risk_distribution = {"Low": 0, "Medium": 0, "High": 0}
    for row in risk_rows:
        risk_distribution[row["risk_level"]] = row["c"]

    return {
        "total_analyzed": int(totals["total"] or 0),
        "email_count": int(totals["emails"] or 0),
        "sms_count": int(totals["sms"] or 0),
        "safe_count": int(totals["safe"] or 0),
        "suspicious_count": int(totals["suspicious"] or 0),
        "risk_distribution": risk_distribution,
        "recent_24h": int(recent_24h),
        "recent_activity": [row_to_history_item(r) for r in recent_rows],
        "message_content_stored": config.STORE_MESSAGE_CONTENT,
    }


def clear_all() -> None:
    """Delete every history row (used by tests)."""
    with get_connection() as conn:
        conn.execute("DELETE FROM predictions")
