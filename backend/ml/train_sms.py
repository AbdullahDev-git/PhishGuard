"""
Train the PhishGuard SMS spam/suspicious-message detection model.

IMPORTANT DATASET LIMITATION:
The SMS Spam Collection's 'spam' class is general spam, not a
phishing-specific label. This model must NOT be described as a fully
validated phishing detector.

Usage (from backend/):
    python ml/train_sms.py
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import config
from ml.train_common import run_training

SMS_LIMITATION = (
    "The SMS dataset is the general SMS Spam Collection: the 'spam' class "
    "means unwanted/spam messages, NOT necessarily phishing. This model is a "
    "spam/suspicious-SMS detector, not a validated phishing detector. The "
    "class imbalance (spam is the minority class) is handled with balanced "
    "class weighting; recall on spam is the primary selection metric."
)


def main() -> int:
    report = run_training(
        modality="sms",
        csv_path=config.CLEAN_SMS_CSV,
        positive_label="spam",
        model_path=config.SMS_MODEL_PATH,
        metadata_path=config.SMS_METADATA_PATH,
        report_path=config.REPORTS_DIR / "training_report_sms.json",
        limitation_note=SMS_LIMITATION,
    )
    best = report["best_model"]
    print(
        f"\nSMS model ready: {best['algorithm']} | "
        f"F1(+)= {best['metrics']['f1_positive']} | "
        f"ROC-AUC= {best['metrics']['roc_auc']}"
    )
    print("Reminder: 'spam' != 'phishing' for this dataset.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
