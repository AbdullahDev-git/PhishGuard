# PhishGuard Backend

PhishGuard detects suspicious and potentially malicious content in **emails** and **SMS messages**.
This repository contains the complete backend: dataset processing, machine learning pipelines,
a REST API, prediction history, statistics, and an automated test suite.

- **Stack:** Python 3.14 · FastAPI · scikit-learn · SQLite · pytest
- **Models:** two independent pipelines (email + SMS), each comparing 3 algorithms
- **Docs (Swagger):** `http://127.0.0.1:8000/docs`

> **Honesty note:** every number in this document was produced by actually running the
> training and evaluation scripts on this machine. Model confidence scores are statistical
> estimates — **not guarantees of real-world safety**.

---

## 1. Backend architecture

```text
backend/
├── main.py                  # FastAPI app: CORS, request-size limit, logging, error handlers, lifespan
├── config.py                # All paths (file-relative) + env-driven settings
├── requirements.txt         # Runtime + test dependencies
├── .env.example             # Configuration template
├── .gitignore
│
├── data/
│   ├── raw/                 # ORIGINAL datasets — never modified
│   └── processed/           # Cleaned datasets (regenerable)
│
├── ml/
│   ├── clean_data.py        # Phase 2: cleaning + validation + dataset report
│   ├── preprocessing.py     # Light normalization + TF-IDF factory
│   ├── evaluate.py          # Metrics (accuracy, P/R/F1, report, confusion matrix, ROC-AUC)
│   ├── train_common.py      # Shared 3-algorithm training/selection routine
│   ├── train_email.py       # Train email model
│   └── train_sms.py         # Train SMS model
│
├── models/
│   ├── email_model.joblib   # {vectorizer, model, labels, algorithm, ...}
│   ├── sms_model.joblib     # self-contained — can never cross-contaminate
│   └── metadata/            # email_metadata.json, sms_metadata.json
│
├── services/
│   ├── model_loader.py      # Lazy, thread-safe model loading + clear 503 errors
│   ├── prediction_service.py# ML prediction + confidence + risk rules
│   ├── indicator_service.py # Rule-based signals (URL text analysis only, never fetched)
│   └── history_service.py   # SQLite persistence + statistics aggregation
│
├── database/
│   ├── connection.py        # WAL-mode connections, auto table creation
│   └── models.py            # Schema DDL + safe row mapping
│
├── schemas/
│   ├── prediction.py        # Analyze request/response models + validation
│   └── common.py            # Health, history, statistics models
│
├── api/routes/
│   ├── health.py            # GET / , GET /health
│   ├── analyze.py           # POST /api/v1/analyze/{email,sms,batch}
│   ├── history.py           # GET/DELETE /api/v1/history[/{id}]
│   ├── statistics.py        # GET /api/v1/statistics
│   └── models.py            # GET /api/v1/models (trained metadata + measured metrics)
│
├── reports/                 # dataset_report.json/md, training_report_email/sms.json
└── tests/                   # 37 pytest tests (isolated temp DB)
```

**Design principles**

- Email and SMS each ship their **own vectorizer + classifier inside one `.joblib` file** —
  they cannot accidentally share the wrong vectorizer.
- Models are loaded **once, lazily** and cached in memory; requests never trigger retraining.
- The ML prediction and the rule-based indicators are **returned as separate fields**
  (`predicted_class` vs `indicators[]`) so they can never be confused for each other.
- All SQL uses **parameterized queries**; message text is **not stored** by default (privacy).

---

## 2. Dataset information

| | Raw | Cleaned |
|---|---|---|
| **Email** | `data/raw/phishing_email_dataset.csv` — 18,650 rows | `data/processed/clean_email.csv` — **17,521 rows** |
| **SMS** | `data/raw/SMSSpamCollection.txt` — 5,572 rows | `data/processed/clean_sms.csv` — **5,158 rows** |

Label distributions (computed by `python ml/clean_data.py`, not hardcoded):

| Dataset | Labels |
|---|---|
| Raw email | Safe Email 11,322 · Phishing Email 7,328 (19 empty/placeholder) |
| Clean email | Safe Email 10,978 (62.7%) · Phishing Email 6,543 (37.3%) |
| Raw SMS | ham 4,825 · spam 747 |
| Clean SMS | ham 4,516 (87.6%) · spam 642 (12.4%) |

Validation results (from `reports/dataset_report.json`):

- 0 empty records in either cleaned file
- 0 conflicting-label groups
- 0 invalid labels
- 0 duplicate texts (deduplicated before splitting)

### Dataset limitations (important)

1. **The SMS dataset is the general SMS Spam Collection. Its `spam` class means
   unwanted/spam messages — it does NOT mean phishing.** The SMS model must be
   described as a **spam/suspicious-SMS detector, not a fully validated phishing detector**.
   This limitation is embedded in `models/metadata/sms_metadata.json`.
2. The email dataset's labels come from the source dataset's own annotation
   ("Safe Email" / "Phishing Email"). Performance reflects that annotation, not a live threat feed.
3. The SMS classes are imbalanced (12.4% spam) — handled with balanced class weighting
   and selection by spam-class F1 rather than accuracy.

---

## 3. Data cleaning process

`python ml/clean_data.py` re-derives the cleaned files from raw **deterministically**
(raw files are opened read-only and never modified):

1. Drop empty / placeholder (`"empty"`) messages.
2. Drop records whose label is outside the allowed set.
3. Drop messages with **conflicting labels** (same text, different labels).
4. Deduplicate exact text.
5. Validate the output (counts, labels, empties, duplicates, conflicts) and write
   `reports/dataset_report.json` + `reports/dataset_report.md`.

---

## 4. Machine learning pipelines

Two independent pipelines (email, SMS), each following the same recipe:

1. Load the cleaned dataset.
2. **Stratified 80/20 train/test split**, `random_state=42` (deduplication happened
   in Phase 2, before the split → no duplicate leakage across splits).
3. **TF-IDF fit on train only** (no leakage), transform test:
   - word-level unigrams + bigrams, lowercase, `max_features=30,000`, `min_df=2`, `sublinear_tf`
   - normalization is intentionally light: **URLs, punctuation and numbers are preserved**
     because they are useful phishing signals.
4. Train **three algorithms** with class-balanced weighting:
   - Multinomial Naive Bayes (balanced sample weights)
   - Logistic Regression (`class_weight='balanced'`, liblinear)
   - Linear SVM (`class_weight='balanced'`)
5. Select the best model by **F1 on the positive class** (phishing / spam), not accuracy.
6. Serialize `{vectorizer, model, labels}` with Joblib + JSON metadata + JSON report.

### Evaluation methodology

- Metrics: accuracy, precision, recall, F1 (positive class + macro), full
  classification report, confusion matrix, ROC-AUC (probability or decision margin).
- Selection metric: **positive-class F1** (rewards catching phishing/spam without
  flooding users with false alarms; recall and precision are reported side by side).
- Single fixed stratified hold-out (20%), seed 42, so runs are reproducible.
- LinearSVC has no `predict_proba`; its confidence is the logistic transform of
  `|decision margin|` — an **uncalibrated score**, documented as such.

---

## 5. Actual evaluation results (measured on this machine)

### Email model — dataset `clean_email.csv` (17,521 records; train 14,016 / test 3,505)

| Algorithm | Accuracy | Precision(+) | Recall(+) | **F1(+)** | F1(macro) | ROC-AUC |
|---|---|---|---|---|---|---|
| MultinomialNB | 0.9812 | 0.9705 | 0.9794 | 0.9749 | 0.9799 | 0.9977 |
| LogisticRegression | 0.9852 | 0.9743 | 0.9862 | 0.9803 | 0.9842 | 0.9987 |
| **LinearSVC ✅ (selected)** | **0.9883** | **0.9796** | **0.9893** | **0.9844** | **0.9875** | **0.9992** |

Confusion matrix of the selected email model (test set, labels `[Phishing, Safe]`):

| | Predicted Phishing | Predicted Safe |
|---|---|---|
| **Actual Phishing** | 1,295 | 14 |
| **Actual Safe** | 27 | 2,169 |

→ Phishing recall 98.93%, phishing precision 97.96% on the held-out test set.

### SMS model — dataset `clean_sms.csv` (5,158 records; train 4,126 / test 1,032)

| Algorithm | Accuracy | Precision(spam) | Recall(spam) | **F1(spam)** | F1(macro) | ROC-AUC |
|---|---|---|---|---|---|---|
| MultinomialNB | 0.9661 | 0.8000 | 0.9688 | 0.8763 | 0.9283 | 0.9908 |
| LogisticRegression | 0.9777 | 0.8832 | 0.9453 | 0.9132 | 0.9502 | 0.9959 |
| **LinearSVC ✅ (selected)** | **0.9845** | **0.9375** | **0.9375** | **0.9375** | **0.9643** | **0.9942** |

Confusion matrix of the selected SMS model (test set, labels `[ham, spam]`):

| | Predicted ham | Predicted spam |
|---|---|---|
| **Actual ham** | 896 | 8 |
| **Actual spam** | 8 | 120 |

→ Spam recall 93.75%, spam precision 93.75% on the held-out test set.
**Reminder: "spam" here is general SMS spam, not phishing** (see §2 limitations).

Full machine-readable results: `reports/training_report_email.json`,
`reports/training_report_sms.json`, `models/metadata/*.json`.

---

## 6. Installation

Windows PowerShell, from the repository root:

```powershell
cd C:\Users\Admin\Desktop\PhishGuard\backend

# Create/activate the virtual environment (already created in this project)
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install dependencies (use python -m pip — bare `pip` may not resolve)
python -m pip install -r requirements.txt
```

Copy `.env.example` to `.env` if you want to change CORS origins, limits, or the
privacy setting (optional — sensible defaults are built in).

---

## 7. Training the models

```powershell
# From backend/
python ml/clean_data.py     # validate + regenerate cleaned datasets + dataset report
python ml/train_email.py    # trains 3 algorithms, saves best -> models/email_model.joblib
python ml/train_sms.py      # trains 3 algorithms, saves best -> models/sms_model.joblib
```

If model files are missing, API requests return **503** with these exact instructions.

---

## 8. Running the server

```powershell
# From backend/
python -m uvicorn main:app --reload
# or explicitly:
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

- Swagger UI: <http://127.0.0.1:8000/docs>
- Health check: <http://127.0.0.1:8000/health>

---

## 9. Running the tests

```powershell
# From backend/
python -m pytest
python -m pytest -v        # verbose, per-test list
```

**Current result: 37 passed, 0 failed** (Python 3.14.6, pytest 9.2.0).
Tests use an isolated temporary SQLite database and never touch real data.

---

## 10. API reference

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | API info + status |
| GET | `/health` | API status, DB status, per-model availability/loading, error hints |
| POST | `/api/v1/analyze/email` | Analyze an email |
| POST | `/api/v1/analyze/sms` | Analyze an SMS |
| POST | `/api/v1/analyze/batch` | Analyze up to 50 messages with one model |
| GET | `/api/v1/history?limit=&offset=` | Paginated prediction history (newest first) |
| GET | `/api/v1/history/{prediction_id}` | One record's details |
| DELETE | `/api/v1/history/{prediction_id}` | Delete one record (404 if absent) |
| GET | `/api/v1/statistics` | Totals, per-type counts, safe/suspicious, risk distribution, recent activity |
| GET | `/api/v1/models` | Per-model training metadata and **measured** evaluation metrics (read from `models/metadata/*.json` — nothing hardcoded) |

### Validation rules

- Empty or whitespace-only messages → **422**
- Email > 20,000 chars → **422**; SMS > 4,096 chars → **422**
- Batch: 1–50 messages, `message_type` must be `email` or `sms`, no empty items → **422**
- Request body > 1 MB → **413**
- Missing prediction id → **404**; invalid query params → **422**
- Missing/unloadable model → **503** with training instructions
- Unexpected errors → **500** generic message (no stack traces leaked)

### Risk level rules (transparent)

```text
malicious = model predicted the positive class ('Phishing Email' / 'spam')
n         = number of matched indicator categories

High   : malicious AND (confidence >= 0.85 OR n >= 3)
Medium : malicious otherwise, OR safe AND n >= 3
Low    : otherwise
```

### Response shape (all analyze endpoints)

```json
{
  "prediction_id": "20a3c973-4e69-440a-a8ff-5c7f2dc5eb02",
  "message_type": "email",
  "predicted_class": "Phishing Email",
  "risk_level": "High",
  "confidence": 0.7161,
  "explanation": "The email model classified this message as 'Phishing Email' with a confidence score of 0.72. ...",
  "indicators": [
    {"category": "urgency", "label": "Urgent or time-pressure language", "detail": "Matched: word 'urgent'; explicit deadline", "matched": ["URGENT", "within 24 hours"]},
    {"category": "credential_request", "label": "Request for passwords or sensitive information", "detail": "Matched: asks about passwords", "matched": ["password"]}
  ],
  "indicator_count": 2,
  "processed_at": "2026-12-17T05:43:14.548139+00:00"
}
```

### Example requests (PowerShell)

```powershell
# Email
Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/v1/analyze/email' -Method Post `
  -ContentType 'application/json' `
  -Body '{"text":"URGENT: verify your password within 24 hours or your account will be suspended."}'

# SMS
Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/v1/analyze/sms' -Method Post `
  -ContentType 'application/json' `
  -Body '{"text":"Hey, meeting moved to 3pm."}'

# Batch
Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/v1/analyze/batch' -Method Post `
  -ContentType 'application/json' `
  -Body '{"message_type":"sms","messages":["Dinner at 7pm?","WIN a free prize at bit.ly/x"]}'

# History & statistics
Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/v1/history?limit=10'
Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/v1/statistics'
```

---

## 11. Prediction history & privacy

- Stored fields: id, message type, predicted label, risk level, confidence,
  indicator **categories**, timestamp.
- **Full message text is NOT stored by default** (`PHISHGUARD_STORE_MESSAGE_CONTENT=false`),
  because emails/SMS often contain personal information. Enable it only if you accept
  that sensitive text will persist in `phishguard.db`.
- Statistics and history responses never expose message content unless it was stored.
- All queries are parameterized; the DB file is git-ignored.

---

## 12. Security & reliability measures

- Environment-based configuration, no hardcoded secrets (`.env.example` provided).
- Configurable CORS (defaults allow the Vite dev/preview servers on
  `localhost:3000`, `5173` and `4173`; override with `PHISHGUARD_CORS_ORIGINS`).
- Request body size cap (1 MB) and per-message length limits.
- Rule-based URL analysis is **pure text inspection — URLs are never fetched or opened**.
- No external paid APIs; detection works fully offline.
- Structured logging; model-load failures produce actionable error messages.
- Generic 500 handler prevents stack-trace leakage.

---

## 13. Frontend (React + Vite)

The repository also contains a complete two-part web interface in `frontend/`:

- **`/` — public marketing site:** hero ("DON'T TRUST. VERIFY."), product
  preview, threat overview, 01–05 pipeline, features, machine-learning section
  (metrics fetched live from `GET /api/v1/models`), CTA and footer.
- **`/app` — the application:** Overview command center, Message Scanner
  (the signature screen), Detection History, Model Intelligence and
  Project Information.

Design: Obsidian `#111318` / Graphite `#1C2028` / Acid Lime `#C8F169`,
Inter + JetBrains Mono, custom CSS design system — no UI or chart frameworks.

Both surfaces include a **dark / light theme toggle** (landing navbar and app
sidebar). The palette is token-driven, the choice is stored in `localStorage`,
and a pre-paint script in `index.html` applies it before React boots, so there
is no flash of the wrong theme.

```powershell
# Terminal 1 — backend (from backend/)
python -m uvicorn main:app --reload

# Terminal 2 — frontend (from frontend/)
npm install        # first time only
npm run dev        # http://localhost:5173
npm run build      # production build -> frontend/dist
```

The frontend talks to the API at `http://127.0.0.1:8000` (override with
`VITE_API_URL`). Message previews shown in Detection History are kept in
**browser localStorage only** — the backend stores metadata, never text.

---

## 14. Known limitations

1. **SMS ≠ phishing:** the SMS model detects general spam from the SMS Spam Collection;
   it is not a validated phishing detector (documented in code, metadata, and API docs).
2. Single stratified hold-out (not k-fold cross-validation) — metrics are honest but
   have no confidence intervals.
3. LinearSVC confidence is an uncalibrated margin score, not a true probability.
4. Rule-based indicators are deliberately simple keyword/regex signals:
   a matched word is a **signal, not proof**, and indicators alone never make the
   ML prediction — they only adjust the displayed risk level.
5. Datasets and trained models are git-ignored (`.gitignore` excludes `*.csv`,
   `*.joblib`) — a fresh clone must run `ml/clean_data.py` and the training scripts.
6. No authentication/rate limiting — acceptable for a local semester project;
   add before any public deployment.
7. The raw email file is named `phishing_email_dataset.csv` (the original prompt
   called it `email_dataset.csv`); the code locates it by config path, not by guesswork.
