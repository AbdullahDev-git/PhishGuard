"""
Evaluation utilities for PhishGuard model training.

Computes and formats:
- accuracy, precision, recall, F1 (positive class + macro)
- classification report (per class)
- confusion matrix
- ROC-AUC (only when a continuous score is available)
"""

from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)


def score_for_positive(model, X, positive_label: str):
    """Return a continuous score for the positive class.

    - predict_proba models -> probability of positive class
    - decision_function models (e.g. LinearSVC) -> signed margin,
      oriented so larger = more positive
    - otherwise None
    """
    classes = list(model.classes_)
    if positive_label not in classes:
        return None

    if hasattr(model, "predict_proba"):
        return model.predict_proba(X)[:, classes.index(positive_label)]

    if hasattr(model, "decision_function"):
        d = model.decision_function(X)
        # sign corresponds to classes_[1]
        return d if classes.index(positive_label) == 1 else -d

    return None


def compute_metrics(y_true, y_pred, y_score=None, positive_label=None) -> dict:
    """Compute a full metrics dict for a binary classifier."""
    labels = sorted(set(y_true) | set(y_pred))
    if positive_label is not None and positive_label not in labels:
        labels = sorted(set(labels) | {positive_label})

    metrics = {
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "precision_positive": None,
        "recall_positive": None,
        "f1_positive": None,
        "precision_macro": round(
            float(precision_score(y_true, y_pred, average="macro", zero_division=0)), 4
        ),
        "recall_macro": round(
            float(recall_score(y_true, y_pred, average="macro", zero_division=0)), 4
        ),
        "f1_macro": round(
            float(f1_score(y_true, y_pred, average="macro", zero_division=0)), 4
        ),
        "classification_report": classification_report(
            y_true, y_pred, output_dict=True, zero_division=0
        ),
        "confusion_matrix": confusion_matrix(y_true, y_pred, labels=labels).tolist(),
        "confusion_matrix_labels": labels,
        "roc_auc": None,
    }

    if positive_label is not None:
        metrics["precision_positive"] = round(
            float(
                precision_score(y_true, y_pred, pos_label=positive_label, zero_division=0)
            ),
            4,
        )
        metrics["recall_positive"] = round(
            float(recall_score(y_true, y_pred, pos_label=positive_label, zero_division=0)),
            4,
        )
        metrics["f1_positive"] = round(
            float(f1_score(y_true, y_pred, pos_label=positive_label, zero_division=0)), 4
        )

    if y_score is not None:
        try:
            binary_true = [1 if y == positive_label else 0 for y in y_true]
            metrics["roc_auc"] = round(float(roc_auc_score(binary_true, y_score)), 4)
        except ValueError:
            metrics["roc_auc"] = None

    return metrics


def format_comparison_table(results: dict) -> str:
    """Pretty-print the candidate comparison table."""
    header = (
        f"{'Algorithm':<24}"
        f"{'Accuracy':>10}{'Prec(+)':>10}{'Rec(+)':>10}{'F1(+)':>10}{'F1(macro)':>11}{'ROC-AUC':>10}"
    )
    lines = [header, "-" * len(header)]
    for name, r in results.items():
        m = r["metrics"]
        roc = f"{m['roc_auc']:.4f}" if m["roc_auc"] is not None else "n/a"
        lines.append(
            f"{name:<24}"
            f"{m['accuracy']:>10.4f}"
            f"{(m['precision_positive'] or 0):>10.4f}"
            f"{(m['recall_positive'] or 0):>10.4f}"
            f"{(m['f1_positive'] or 0):>10.4f}"
            f"{m['f1_macro']:>11.4f}"
            f"{roc:>10}"
        )
    return "\n".join(lines)
