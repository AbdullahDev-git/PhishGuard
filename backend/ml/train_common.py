"""
Shared training routine used by ml/train_email.py and ml/train_sms.py.

For each modality:
1. Load the cleaned dataset.
2. Stratified train/test split (reproducible seed, dedup already done in
   Phase 2 -> no leakage from duplicates across the split).
3. Fit TF-IDF on TRAIN only, transform TEST.
4. Train and compare three algorithms:
      - Multinomial Naive Bayes (balanced sample weights)
      - Logistic Regression       (class_weight='balanced')
      - Linear SVM                (class_weight='balanced')
5. Select the best model by F1 on the positive class (not accuracy).
6. Serialize {vectorizer, model} with Joblib + JSON metadata + report.
"""

import json
import platform
import sys
from datetime import datetime, timezone
from pathlib import Path

import joblib
import sklearn
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import MultinomialNB
from sklearn.linear_model import LogisticRegression
from sklearn.svm import LinearSVC
from sklearn.utils.class_weight import compute_sample_weight

import config
from ml.evaluate import compute_metrics, format_comparison_table, score_for_positive
from ml.preprocessing import build_vectorizer, load_clean_csv


def _candidate_models(seed: int) -> dict:
    """Return {name: (estimator, hyperparams_dict)} for the three candidates."""
    return {
        "MultinomialNB": (
            MultinomialNB(alpha=1.0),
            {"alpha": 1.0, "class_weighting": "balanced sample weights"},
        ),
        "LogisticRegression": (
            LogisticRegression(
                max_iter=1000,
                solver="liblinear",
                class_weight="balanced",
                random_state=seed,
            ),
            {
                "max_iter": 1000,
                "solver": "liblinear",
                "class_weight": "balanced",
                "random_state": seed,
            },
        ),
        "LinearSVC": (
            LinearSVC(
                class_weight="balanced",
                random_state=seed,
                max_iter=10000,
            ),
            {"class_weight": "balanced", "random_state": seed, "max_iter": 10000},
        ),
    }


def run_training(
    modality: str,
    csv_path: Path,
    positive_label: str,
    model_path: Path,
    metadata_path: Path,
    report_path: Path,
    limitation_note: str,
) -> dict:
    """Train, evaluate, select and persist the best model for one modality."""
    seed = config.RANDOM_SEED

    texts, labels = load_clean_csv(csv_path)
    class_counts = {c: labels.count(c) for c in sorted(set(labels))}

    print(f"\n===== TRAINING {modality.upper()} MODEL =====")
    print(f"Dataset: {csv_path.name} | records: {len(texts)} | classes: {class_counts}")

    X_train, X_test, y_train, y_test = train_test_split(
        texts,
        labels,
        test_size=config.TEST_SIZE,
        random_state=seed,
        stratify=labels,
    )
    print(f"Split: train={len(X_train)} test={len(X_test)} "
          f"(test_size={config.TEST_SIZE}, seed={seed}, stratified)")

    vectorizer = build_vectorizer()
    X_train_vec = vectorizer.fit_transform(X_train)   # fit on TRAIN only
    X_test_vec = vectorizer.transform(X_test)
    print(f"TF-IDF features: {X_train_vec.shape[1]} "
          f"(train matrix {X_train_vec.shape[0]} x {X_train_vec.shape[1]})")

    balanced_weights = compute_sample_weight("balanced", y_train)

    candidates = _candidate_models(seed)
    results: dict[str, dict] = {}
    fitted: dict[str, object] = {}

    for name, (model, params) in candidates.items():
        print(f"Training {name} ...", flush=True)
        if name == "MultinomialNB":
            model.fit(X_train_vec, y_train, sample_weight=balanced_weights)
        else:
            model.fit(X_train_vec, y_train)

        y_pred = model.predict(X_test_vec)
        y_score = score_for_positive(model, X_test_vec, positive_label)
        metrics = compute_metrics(
            y_test, y_pred, y_score=y_score, positive_label=positive_label
        )
        results[name] = {"hyperparameters": params, "metrics": metrics}
        fitted[name] = model

    print()
    print(format_comparison_table(results))

    best_name = max(results, key=lambda n: results[n]["metrics"]["f1_positive"])
    best_metrics = results[best_name]["metrics"]
    best_model = fitted[best_name]

    print(f"\nSelected best model: {best_name} "
          f"(positive-class F1 = {best_metrics['f1_positive']})")

    # Persist artifacts -------------------------------------------------------
    model_path.parent.mkdir(parents=True, exist_ok=True)
    metadata_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.parent.mkdir(parents=True, exist_ok=True)

    artifact = {
        "modality": modality,
        "algorithm": best_name,
        "vectorizer": vectorizer,
        "model": best_model,
        "labels": sorted(set(labels)),
        "positive_label": positive_label,
        "random_seed": seed,
        "trained_at": datetime.now(timezone.utc).isoformat(),
    }
    joblib.dump(artifact, model_path)

    metadata = {
        "modality": modality,
        "algorithm": best_name,
        "positive_label": positive_label,
        "labels": artifact["labels"],
        "trained_at": artifact["trained_at"],
        "random_seed": seed,
        "test_size": config.TEST_SIZE,
        "dataset_file": str(csv_path.name),
        "dataset_records": len(texts),
        "class_distribution": class_counts,
        "train_records": len(X_train),
        "test_records": len(X_test),
        "tfidf_features": int(X_train_vec.shape[1]),
        "tfidf_config": {
            "ngram_range": [1, 2],
            "max_features": 30000,
            "min_df": 2,
            "sublinear_tf": True,
            "lowercase": True,
        },
        "best_model_metrics": best_metrics,
        "all_candidate_metrics": {
            n: r["metrics"] for n, r in results.items()
        },
        "selection_metric": f"F1 of positive class ('{positive_label}')",
        "environment": {
            "python": platform.python_version(),
            "scikit_learn": sklearn.__version__,
            "platform": platform.platform(),
        },
        "artifact_file": model_path.name,
        "limitation_note": limitation_note,
    }
    metadata_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    report = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "modality": modality,
        "dataset": metadata["dataset_file"],
        "records": len(texts),
        "class_distribution": class_counts,
        "split": {
            "test_size": config.TEST_SIZE,
            "random_seed": seed,
            "stratified": True,
            "train": len(X_train),
            "test": len(X_test),
        },
        "vectorizer": metadata["tfidf_config"],
        "candidates": results,
        "best_model": {"algorithm": best_name, "metrics": best_metrics},
        "selection_metric": metadata["selection_metric"],
        "limitation_note": limitation_note,
    }
    report_path.write_text(json.dumps(report, indent=2), encoding="utf-8")

    print(f"Saved model:      {model_path}")
    print(f"Saved metadata:   {metadata_path}")
    print(f"Saved report:     {report_path}")

    return report
