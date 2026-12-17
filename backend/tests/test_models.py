"""Tests for GET /api/v1/models (model metadata + measured metrics)."""


def test_models_endpoint_returns_trained_metadata(client):
    resp = client.get("/api/v1/models")
    assert resp.status_code == 200
    data = resp.json()

    assert "generated_at" in data
    assert set(data["models"].keys()) == {"email", "sms"}

    for modality in ("email", "sms"):
        entry = data["models"][modality]
        assert entry["available"] is True
        assert entry["error"] is None
        md = entry["metadata"]

        # Metadata must come from the actual training run
        assert md["algorithm"] in ("MultinomialNB", "LogisticRegression", "LinearSVC")
        assert md["dataset_records"] > 0
        assert md["random_seed"] == 42
        assert 0.0 < md["test_size"] < 1.0
        assert "limitation_note" in md

        # All three candidates compared, metrics within valid ranges
        candidates = md["all_candidate_metrics"]
        assert set(candidates) == {
            "MultinomialNB",
            "LogisticRegression",
            "LinearSVC",
        }
        for name, m in candidates.items():
            assert 0.0 <= m["accuracy"] <= 1.0, name
            assert 0.0 <= m["f1_positive"] <= 1.0, name
            assert m["roc_auc"] is None or 0.0 <= m["roc_auc"] <= 1.0

        # Best model must actually be the best positive-class F1
        best = md["best_model"]["metrics"] if "best_model" in md else md["best_model_metrics"]
        expected_best = max(m["f1_positive"] for m in candidates.values())
        assert best["f1_positive"] == expected_best
        assert md["algorithm"] in candidates


def test_sms_metadata_documents_spam_limitation(client):
    resp = client.get("/api/v1/models")
    sms = resp.json()["models"]["sms"]["metadata"]
    assert "spam" in sms["limitation_note"].lower()
    assert "phishing" in sms["limitation_note"].lower()


def test_models_endpoint_exposes_confusion_matrix(client):
    resp = client.get("/api/v1/models")
    for modality in ("email", "sms"):
        best = resp.json()["models"][modality]["metadata"]["best_model_metrics"]
        matrix = best["confusion_matrix"]
        assert len(matrix) == 2 and all(len(row) == 2 for row in matrix)
        assert sum(sum(r) for r in matrix) > 0
