# PhishGuard — Project Description Report

**Title:** PhishGuard — AI-Assisted Phishing Email & Suspicious SMS Detection Platform
**Team:** Muhammad Abdullah Noor · Mehrab Fiaz
**Repository:** `https://github.com/AbdullahDev-git/PhishGuard`
**Stack:** Python 3.14 · FastAPI · scikit-learn · SQLite · pytest ‖ React 18 · Vite 6 · custom CSS design system

> **Honesty statement:** every metric in this report was produced by actually running the
> training, evaluation and test scripts on the development machine. Confidence scores are
> statistical estimates from a held-out test set — **not guarantees of real-world safety**.

---

## Table of contents

1. [Project overview](#1-project-overview)
2. [Objectives and scope](#2-objectives-and-scope)
3. [System architecture](#3-system-architecture)
4. [Datasets](#4-datasets)
5. [Data cleaning and validation](#5-data-cleaning-and-validation)
6. [Machine learning pipeline](#6-machine-learning-pipeline)
7. [Evaluation results (measured)](#7-evaluation-results-measured)
8. [REST API](#8-rest-api)
9. [Prediction history, statistics and privacy](#9-prediction-history-statistics-and-privacy)
10. [Security and reliability](#10-security-and-reliability)
11. [Frontend](#11-frontend)
12. [Testing and verification](#12-testing-and-verification)
13. [Limitations (declared, not hidden)](#13-limitations-declared-not-hidden)
14. [Future scope](#14-future-scope)
15. [Conclusion](#15-conclusion)

---

## 1. Project overview

PhishGuard is a full-stack, offline-capable security tool that inspects **emails** and
**SMS messages** and returns:

- a **machine-learning classification** (`Phishing Email` / `Safe Email`, `spam` / `ham`),
- a **transparent risk level** (High / Medium / Low) derived from explicit rules,
- **rule-based indicators** (urgency, credential request, suspicious URL, etc.) with the
  exact phrases that matched,
- a human-readable **explanation** of the result.

The ML prediction and the rule signals are returned as **separate fields**, so a keyword
match can never be mistaken for a model decision.

The system has three deliverable parts:

| Part | Technology | Purpose |
|---|---|---|
| **ML pipelines** | scikit-learn | Clean data → train 3 algorithms → select the best → export model + metadata |
| **Backend** | FastAPI + SQLite | REST API: analyze, batch, history, statistics, model metadata, health |
| **Frontend** | React 18 + Vite | Public landing site (`/`) and the working application (`/app`) |

Everything runs locally: no paid APIs, no external detection services, and **URLs found in
messages are never fetched** — they are analysed as text only.

---

## 2. Objectives and scope

**Objectives**

1. Detect phishing/suspicious content in email and SMS with measurable, reproducible accuracy.
2. Be *explainable*: show why a message was flagged (matched phrases, indicators, risk rules).
3. Be *honest*: publish measured metrics, class definitions and dataset limitations.
4. Be *private*: never store message text by default; parameterised SQL only.
5. Be *usable*: a polished web interface for non-technical users plus a documented API.

**In scope**

- Supervised text classification (TF-IDF + classic ML algorithms), not deep learning.
- Single-user local deployment with SQLite persistence.
- Rule-based risk layering on top of the model output.

**Out of scope (deliberately)**

- Live threat feeds, sandboxing, URL/attachment detonation (URLs are not opened).
- User accounts / multi-tenancy, cloud deployment.
- Claiming to be a validated phishing detector for SMS (see §13).

---

## 3. System architecture

```text
                       ┌──────────────────────────────────────────────┐
   Browser ───────────►│  React SPA                                   │
   /  landing site     │  • tokens.css  (dark + light theme)          │
   /app  application   │  • api.js → http://127.0.0.1:8000            │
                       └───────────────────┬──────────────────────────┘
                                           │ JSON over HTTP (CORS-restricted)
                       ┌───────────────────▼──────────────────────────┐
                       │  FastAPI (main.py)                           │
                       │  CORS · 1 MB body cap · logging · handlers   │
                       ├──────────────────────────────────────────────┤
                       │ api/routes/   health · analyze · history     │
                       │               statistics · models            │
                       ├──────────────────────────────────────────────┤
                       │ services/     model_loader (lazy, cached)    │
                       │               prediction_service (ML+rules)  │
                       │               indicator_service (text only)  │
                       │               history_service (SQLite)       │
                       ├──────────────────────┬───────────────────────┤
                       │  models/*.joblib     │  phishguard.db (WAL)  │
                       │  models/metadata/    │  predictions table    │
                       │  reports/            │  (no message text)    │
                       └──────────────────────┴───────────────────────┘
```

**Backend layout**

```text
backend/
├── main.py                # app, CORS, size limit, logging, error handlers, lifespan
├── config.py              # file-relative paths + env-driven settings
├── data/{raw,processed}/  # raw never modified; cleaned regenerable
├── ml/                    # clean_data, preprocessing, evaluate, train_common, train_email, train_sms
├── models/                # email_model.joblib, sms_model.joblib, metadata/*.json
├── services/              # model_loader, prediction_service, indicator_service, history_service
├── database/              # connection (WAL), schema DDL
├── schemas/               # Pydantic request/response validation
├── api/routes/            # the five route modules
├── reports/               # dataset_report, training_report_email/sms (JSON + MD)
└── tests/                 # 37 pytest tests (isolated temporary DB)
```

**Design principles**

- Email and SMS each ship **their own vectorizer + classifier inside one `.joblib`** —
  cross-contamination is structurally impossible.
- Models are loaded **once, lazily and thread-safely**; a request never triggers retraining.
- **Parameterised SQL only**; the DB file is git-ignored.
- File-relative configuration, so the project runs from any checkout path.

---

## 4. Datasets

| | Raw | Cleaned |
|---|---|---|
| **Email** | `data/raw/phishing_email_dataset.csv` — 18,650 rows | `data/processed/clean_email.csv` — **17,521 rows** |
| **SMS** | `data/raw/SMSSpamCollection.txt` — 5,572 rows | `data/processed/clean_sms.csv` — **5,158 rows** |

Label distributions (computed by `ml/clean_data.py`, not hardcoded):

| Dataset | Labels |
|---|---|
| Raw email | Safe Email 11,322 · Phishing Email 7,328 (19 empty/placeholder) |
| Clean email | Safe Email 10,978 (62.7%) · Phishing Email 6,543 (37.3%) |
| Raw SMS | ham 4,825 · spam 747 |
| Clean SMS | ham 4,516 (87.6%) · spam 642 (12.4%) |

Validation results (from `reports/dataset_report.json`): 0 empty records, 0 conflicting-label
groups, 0 invalid labels, 0 duplicate texts after deduplication.

**Declared dataset limitations**

1. The SMS data is the general **SMS Spam Collection** — `spam` means unwanted/spam
   messages, **not phishing**. The SMS model is therefore described as a
   **spam / suspicious-SMS detector**, and this note is embedded in
   `models/metadata/sms_metadata.json` and shown in the UI.
2. Email labels come from the source dataset's own annotation; performance reflects that
   annotation, not a live threat feed.
3. SMS classes are imbalanced (12.4% spam) → balanced class weights and selection by
   **spam-class F1**, not accuracy.

---

## 5. Data cleaning and validation

`python ml/clean_data.py` re-derives the cleaned files from raw **deterministically**
(raw opened read-only, never modified):

1. Drop empty / placeholder (`"empty"`) messages.
2. Drop records whose label is outside the allowed label set.
3. Drop messages with **conflicting labels** (same text, different labels).
4. **Deduplicate** exact text — this happens *before* the train/test split, so no duplicate
   can leak across splits.
5. Validate the output (counts, labels, empties, duplicates, conflicts) and write
   `reports/dataset_report.json` + `reports/dataset_report.md`.

---

## 6. Machine learning pipeline

Two independent pipelines (email, SMS) follow the same recipe:

1. Load the cleaned dataset.
2. **Stratified 80/20 train/test split**, `random_state = 42` (reproducible).
3. **TF-IDF fitted on the training split only**, then applied to the test split (no leakage):
   - word-level **unigrams + bigrams**, lowercase, `max_features = 30,000`,
     `min_df = 2`, `sublinear_tf = True`;
   - normalization is intentionally **light** — URLs, punctuation and numbers are preserved
     because they are useful phishing signals (e.g. `http://192.168.1.10/login`).
4. Train **three algorithms** with class-balanced weighting:
   - Multinomial Naive Bayes (balanced sample weights),
   - Logistic Regression (`class_weight='balanced'`, `liblinear`),
   - Linear SVM (`class_weight='balanced'`).
5. **Select the best model by F1 on the positive class** (phishing / spam), not accuracy.
6. Serialize `{vectorizer, model, labels}` with Joblib, plus JSON metadata and a JSON report.

**Why these choices**

| Choice | Reason |
|---|---|
| TF-IDF + linear models | Text is high-dimensional and sparse; linear SVMs are the classic, strong and fast solution for this regime |
| Positive-class F1 as the selection metric | Rewards catching phishing without flooding the user with false alarms; robust to the SMS imbalance |
| Balanced class weights | Compensates for 12.4% spam / 37.3% phishing class share |
| Light normalization | Stripping URLs/punctuation would destroy exactly the signals phishing relies on |
| Deduplicate before splitting | Prevents the same message appearing in train *and* test (leakage) |
| Fixed seed 42 + fixed hold-out | Every reported number is reproducible |

**Evaluation methodology:** accuracy, precision, recall, F1 (positive class + macro), full
classification report, confusion matrix, ROC-AUC. LinearSVC has no `predict_proba`, so its
confidence is the logistic transform of `|decision margin|` — an **uncalibrated score**,
documented as such in the API and the UI.

---

## 7. Evaluation results (measured)

### 7.1 Email model — `clean_email.csv` (17,521 records; train 14,016 / test 3,505)

| Algorithm | Accuracy | Precision(+) | Recall(+) | **F1(+)** | F1(macro) | ROC-AUC |
|---|---|---|---|---|---|---|
| MultinomialNB | 0.9812 | 0.9705 | 0.9794 | 0.9749 | 0.9799 | 0.9977 |
| LogisticRegression | 0.9852 | 0.9743 | 0.9862 | 0.9803 | 0.9842 | 0.9987 |
| **LinearSVC ✅ selected** | **0.9883** | **0.9796** | **0.9893** | **0.9844** | **0.9875** | **0.9992** |

Confusion matrix of the selected email model (test set, labels `[Phishing, Safe]`):

| | Predicted Phishing | Predicted Safe |
|---|---|---|
| **Actual Phishing** | 1,295 (TP) | 14 (FN) |
| **Actual Safe** | 27 (FP) | 2,169 (TN) |

→ **Phishing recall 98.93 %**, **phishing precision 97.96 %**, accuracy **98.83 %** on the
held-out test set of 3,505 messages (1,309 phishing + 2,196 safe).

### 7.2 SMS model — `clean_sms.csv` (5,158 records; train 4,126 / test 1,032)

| Algorithm | Accuracy | Precision(spam) | Recall(spam) | **F1(spam)** | F1(macro) | ROC-AUC |
|---|---|---|---|---|---|---|
| MultinomialNB | 0.9661 | 0.8000 | 0.9688 | 0.8763 | 0.9283 | 0.9908 |
| LogisticRegression | 0.9777 | 0.8832 | 0.9453 | 0.9132 | 0.9502 | 0.9959 |
| **LinearSVC ✅ selected** | **0.9845** | **0.9375** | **0.9375** | **0.9375** | **0.9643** | **0.9942** |

Confusion matrix of the selected SMS model (test set, labels `[ham, spam]`):

| | Predicted ham | Predicted spam |
|---|---|---|
| **Actual ham** | 896 (TN) | 8 (FP) |
| **Actual spam** | 8 (FN) | 120 (TP) |

→ **Spam recall 93.75 %**, **spam precision 93.75 %**, accuracy **98.45 %** on 1,032
held-out messages. Reminder: `spam` here is general SMS spam, not phishing (§4).

### 7.3 Headline numbers

| Metric | Email | SMS |
|---|---|---|
| Selected algorithm | LinearSVC | LinearSVC |
| **Accuracy** | **98.83 %** | **98.45 %** |
| **F1 (positive class)** | **98.44 %** | **93.75 %** |
| Precision / Recall (positive) | 97.96 % / 98.93 % | 93.75 % / 93.75 % |
| ROC-AUC | 0.9992 | 0.9942 |
| Test set | 3,505 | 1,032 |
| Train / test split | 80 / 20 stratified, seed 42 | 80 / 20 stratified, seed 42 |

Machine-readable copies: `reports/training_report_email.json`,
`reports/training_report_sms.json`, `models/metadata/*.json` — the API and the UI read
**these files**, so no number in the product is hardcoded.

---

## 8. REST API

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | API info + status |
| GET | `/health` | API status, DB status, per-model availability/loading, error hints |
| POST | `/api/v1/analyze/email` | Analyze an email |
| POST | `/api/v1/analyze/sms` | Analyze an SMS |
| POST | `/api/v1/analyze/batch` | Analyze up to 50 messages with one model |
| GET | `/api/v1/history?limit=&offset=` | Paginated history, newest first |
| GET | `/api/v1/history/{prediction_id}` | One record's details |
| DELETE | `/api/v1/history/{prediction_id}` | Delete one record (404 if absent) |
| GET | `/api/v1/statistics` | Totals, per-type counts, safe/suspicious, risk distribution, recent activity |
| GET | `/api/v1/models` | Per-model training metadata + **measured** metrics (read from `models/metadata/*.json`) |

Interactive documentation: **`http://127.0.0.1:8000/docs`** (Swagger UI).

**Validation and error contract**

| Condition | Code |
|---|---|
| Empty / whitespace-only message, invalid query params, batch problems | 422 |
| Email > 20,000 chars, SMS > 4,096 chars | 422 |
| Batch not 1–50 items, wrong `message_type`, empty item | 422 |
| Request body > 1 MB | 413 |
| Missing prediction id / unknown path | 404 |
| Model missing or unloadable | 503 with training instructions |
| Unexpected error | 500 generic message (no stack traces) |

**Transparent risk rules**

```text
malicious = model predicted the positive class ('Phishing Email' / 'spam')
n         = number of matched indicator categories

High   : malicious AND (confidence >= 0.85 OR n >= 3)
Medium : malicious otherwise, OR safe AND n >= 3
Low    : otherwise
```

**Response shape (analyze endpoints)**

```json
{
  "prediction_id": "20a3c973-4e69-440a-a8ff-5c7f2dc5eb02",
  "message_type": "email",
  "predicted_class": "Phishing Email",
  "risk_level": "High",
  "confidence": 0.7161,
  "explanation": "The email model classified this message as 'Phishing Email' ...",
  "indicators": [
    {"category": "urgency", "label": "Urgent or time-pressure language",
     "detail": "Matched: word 'urgent'; explicit deadline",
     "matched": ["URGENT", "within 24 hours"]}
  ],
  "indicator_count": 2,
  "processed_at": "2026-12-17T05:43:14.548139+00:00"
}
```

---

## 9. Prediction history, statistics and privacy

- **Stored fields:** id, message type, predicted label, risk level, confidence, indicator
  **categories**, timestamp.
- **Message text is NOT stored by default** (`PHISHGUARD_STORE_MESSAGE_CONTENT=false`),
  because emails/SMS often contain personal information. History and statistics responses
  never expose message content unless storage was explicitly enabled.
- Message previews shown in the UI live in **browser localStorage only** — the backend
  stores metadata, never text.
- History supports pagination, single-record detail and deletion; statistics are aggregated
  in SQL (totals, per-type, safe/suspicious, risk distribution, recent 24 h activity) and are
  always consistent with history (verified by data-flow tests).

---

## 10. Security and reliability

- Environment-based configuration, no hardcoded secrets (`.env.example` provided).
- **CORS** restricted to the Vite dev/preview origins (`localhost:5173`, `4173`, `3000`);
  other origins are rejected (verified by preflight tests).
- Request body size cap (1 MB) + per-message length limits → 413/422 instead of OOM risk.
- Rule-based URL analysis is **pure text inspection — URLs are never fetched or opened**.
- Fully offline detection: no external paid APIs.
- SQLite in **WAL mode**, auto table creation, parameterised queries only.
- Structured logging; model-load failures return actionable messages; generic 500 handler
  prevents stack-trace leakage.
- Frontend keeps previews in `localStorage`; the backend DB file is git-ignored.

---

## 11. Frontend

Two-part React 18 + Vite 6 interface, custom CSS design system — **no UI or chart frameworks**.

**`/` — public landing site (9 sections):** hero ("DON'T TRUST. VERIFY."), product preview,
threat overview, 01–05 pipeline, features, machine-learning section (metrics fetched live
from `GET /api/v1/models`), CTA and footer.

**`/app` — the application (5 screens):**

| Screen | What it does |
|---|---|
| Overview | Command center: totals, threat distribution, recent scans, API/model status |
| Scanner | The signature screen: email/SMS modes, demo samples, live analysis, indicators, history shortcut |
| Detection History | Paginated log with risk pills, detail view, delete, privacy note |
| Model Intelligence | Per-model metadata, algorithm comparison table, F1 bars, confusion matrix, dataset statistics |
| Project Information | Architecture pipeline, tech stack, team (Muhammad Abdullah Noor, Mehrab Fiaz), academic disclaimer |

**Design system:** Obsidian `#111318` / Graphite `#1C2028` / Acid Lime `#C8F169`,
Warm Ivory `#E9E8E2`, muted `#9297A1`, danger `#F07878`, warning `#E9B86E`;
Inter + JetBrains Mono; motion on a single easing curve.

**Dark + light themes:** the palette is token-driven (`styles/tokens.css`), with a
`[data-theme='light']` override and `*-rgb` channels so one change re-tints every glow,
line and grid. The toggle lives in the landing navbar and the app sidebar, persists to
`localStorage` (`phishguard.theme`), and a pre-paint script in `index.html` applies it
before React boots — no flash of the wrong theme. The dark shield "instrument" panel is
intentionally pinned dark in both themes.

**Data flow:** everything displayed (metrics, dataset sizes, confusion matrices) comes from
`GET /api/v1/models` → `models/metadata/*.json`. Nothing is invented or hardcoded in the UI;
demo content is labelled *demonstration data*, and there are no fabricated accuracy claims,
pricing or testimonials.

---

## 12. Testing and verification

| Suite | Count | What it proves |
|---|---|---|
| **pytest** (`backend/tests/`) | **37** | Endpoints, validation limits (413/422/404/503), risk rules, privacy (no message text), statistics invariants, models endpoint == metadata on disk, CORS allow/deny |
| **Live E2E script** (httpx vs running server) | **122** | Real model predictions, batch behaviour, boundaries, history/statistics data flow, dataset row counts, models-metadata byte equality, CORS, frontend↔backend API contract |
| **Static route/module checks** | **23** | 6 backend routes serve, 17 frontend modules transform |
| **Headless-Chrome render tests** | **12** | All 6 pages × dark/light render with zero JS errors, correct `data-theme`, hero banner absent |
| **Theme toggle harness** | 1 check | Real click → theme flips → persists → restored after reload → toggles back |
| **480 px overflow harness** | 1 check | All 6 routes fit a phone-width viewport, toggle present |

**Total ≈ 196 automated checks, 0 product defects.**

Also verified in a real browser: live metrics in the DOM (`0.9844`, `0.9375`, `98.83 %`),
`API CONNECTED` status, and screenshots of light/dark on landing, overview, scanner and
model intelligence.

Run commands:

```powershell
# Backend tests (from backend/)
.\venv\Scripts\python.exe -m pytest -q

# Live API suite (from backend/)
.\venv\Scripts\python.exe <path>\phishguard_e2e.py

# Frontend build (from frontend/)
npm run build          # production build, 0 warnings

# Servers
python -m uvicorn main:app --reload      # backend → http://127.0.0.1:8000
npm run dev                              # frontend → http://localhost:5173
```

---

## 13. Limitations (declared, not hidden)

1. **SMS ≠ phishing:** the SMS model detects general SMS spam; it is not a validated
   phishing detector. Documented in code, metadata, API and UI.
2. **Annotation-bound performance:** email metrics reflect the source dataset's labels,
   not a live threat feed — accuracy on real inboxes will differ.
3. **Single stratified hold-out** (20%, seed 42): honest but no confidence intervals;
   k-fold cross-validation is future work.
4. **LinearSVC confidence is uncalibrated** — a logistic transform of the decision margin,
   not a true probability.
5. **Rule-based indicators are deliberately simple** keyword/regex signals; a matched word
   is a *signal, not proof*, and indicators never change the ML prediction — they only
   adjust the displayed risk level.
6. **No dynamic analysis:** URLs and attachments are never fetched or opened.
7. **Single-user, local-first:** no authentication, no multi-tenant isolation.

---

## 14. Future scope

1. Stratified k-fold cross-validation + confidence intervals; probability calibration
   (Platt/isotonic) so confidence scores are trustworthy.
2. A phishing-labelled SMS dataset (or combined email+SMS phishing corpus) to close the
   SMS scope gap.
3. Character n-grams / better tokenization for obfuscated URLs and homoglyph attacks.
4. Optional, user-initiated URL reputation checks (currently URLs are never fetched).
5. Dockerised deployment, CI running the full 196-check suite on every push.
6. Multi-user accounts with per-user history, authentication and role-based access.
7. Model drift monitoring: periodic re-evaluation against fresh labelled data.
8. Richer explainability (per-feature TF-IDF contributions) in the UI.

---

## 15. Conclusion

PhishGuard delivers a complete, testable and honest phishing-detection system:

- **Measured accuracy:** email **98.83 %** (F1+ **98.44 %**), SMS **98.45 %**
  (spam F1 **93.75 %**), ROC-AUC 0.9992 / 0.9942 — all from a fixed, reproducible
  80/20 stratified split with seed 42.
- **Explainable output:** classification + transparent risk rules + matched-phrase
  indicators + a plain-language explanation.
- **Production-shaped backend:** 10 documented endpoints, strict validation and error
  contracts, privacy-by-default history, CORS and size limits, Swagger docs.
- **Considered frontend:** two-part React app with a token-driven dark/light design system,
  metrics sourced live from the model metadata files.
- **Evidence:** ~196 automated checks across pytest, live E2E and headless-browser
  rendering, with **zero product defects**.

The system is deliberately explicit about what it is not — a local, offline, dataset-bound
detector with uncalibrated confidence — which is exactly what makes its reported numbers
trustworthy.

---
*Report generated for the PhishGuard repository. All figures trace back to
`backend/reports/*.json` and `backend/models/metadata/*.json`.*
