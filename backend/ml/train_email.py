"""
Train the PhishGuard EMAIL phishing detection model.

Usage (from backend/):
    python ml/train_email.py
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import config
from ml.train_common import run_training

EMAIL_LIMITATION = (
    "Labels come from the source dataset's 'Safe Email'/'Phishing Email' "
    "annotation; performance reflects that annotation, not a live threat feed."
)


def main() -> int:
    report = run_training(
        modality="email",
        csv_path=config.CLEAN_EMAIL_CSV,
        positive_label="Phishing Email",
        model_path=config.EMAIL_MODEL_PATH,
        metadata_path=config.EMAIL_METADATA_PATH,
        report_path=config.REPORTS_DIR / "training_report_email.json",
        limitation_note=EMAIL_LIMITATION,
    )
    best = report["best_model"]
    print(
        f"\nEmail model ready: {best['algorithm']} | "
        f"F1(+)= {best['metrics']['f1_positive']} | "
        f"ROC-AUC= {best['metrics']['roc_auc']}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
