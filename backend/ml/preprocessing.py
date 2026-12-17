"""
Shared text preprocessing for PhishGuard ML pipelines.

Design notes:
- Normalization is intentionally LIGHT. Punctuation, URLs, numbers, and
  symbols are preserved because they are useful phishing signals.
- Word-level TF-IDF (unigrams + bigrams) is the primary feature space.
"""

from pathlib import Path

import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer

import config


def normalize_text(text: str) -> str:
    """Light normalization: strip surrounding whitespace only.

    Deliberately does NOT remove URLs, punctuation, or numbers.
    """
    if text is None:
        return ""
    return str(text).strip()


def build_vectorizer() -> TfidfVectorizer:
    """Word-level TF-IDF vectorizer shared by all candidate algorithms.

    The vectorizer instance is fit on TRAIN data only (caller's
    responsibility) to prevent leakage.
    """
    return TfidfVectorizer(
        lowercase=True,
        ngram_range=(1, 2),          # unigrams + bigrams
        max_features=30000,          # bounded memory footprint
        min_df=2,                    # drop ultra-rare tokens
        sublinear_tf=True,           # dampen raw term-frequency scale
        strip_accents=None,          # keep text as-is otherwise
    )


def load_clean_csv(path: Path) -> tuple[list[str], list[str]]:
    """Load a processed dataset (text, label) and validate basic invariants."""
    if not path.exists():
        raise FileNotFoundError(
            f"Cleaned dataset not found: {path}. "
            f"Run 'python ml/clean_data.py' first."
        )

    df = pd.read_csv(path, dtype=str).fillna("")
    if list(df.columns) != ["text", "label"]:
        raise ValueError(
            f"Unexpected columns in {path.name}: {list(df.columns)} (expected ['text', 'label'])"
        )

    df["text"] = df["text"].map(normalize_text)
    df["label"] = df["label"].str.strip()

    before = len(df)
    df = df[(df["text"] != "") & (df["label"] != "")]
    dropped = before - len(df)

    if dropped:
        print(f"[preprocessing] dropped {dropped} empty rows from {path.name}")

    if df.empty:
        raise ValueError(f"{path.name} contains no usable records")

    return df["text"].tolist(), df["label"].tolist()
