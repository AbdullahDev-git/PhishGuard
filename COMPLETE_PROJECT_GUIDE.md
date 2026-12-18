# PhishGuard — The Complete Guide (everything, file by file)

> Companion to [`PROJECT_REPORT.md`](PROJECT_REPORT.md) (formal report) and
> [`VIVA_PREPARATION.md`](VIVA_PREPARATION.md) (viva Q&A).
> This file answers: **what it is, what it does, how the models were trained, where every
> result lives in the code, and where anything that gets saved as data is written.**

---

## Table of contents

1. [What PhishGuard is](#1-what-phishguard-is)
2. [What it does (user point of view)](#2-what-it-does-user-point-of-view)
3. [Big picture — three layers and one data flow](#3-big-picture--three-layers-and-one-data-flow)
4. [Repository map](#4-repository-map)
5. [Backend — file by file](#5-backend--file-by-file)
6. [Frontend — file by file](#6-frontend--file-by-file)
7. [How the models were trained (step by step)](#7-how-the-models-were-trained-step-by-step)
8. [EVERYTHING that is saved to disk — master inventory](#8-everything-that-is-saved-to-disk--master-inventory)
9. [Inside each saved file](#9-inside-each-saved-file)
10. [Runtime data: the SQLite database](#10-runtime-data-the-sqlite-database)
11. [Data saved in the browser (not on the server)](#11-data-saved-in-the-browser-not-on-the-server)
12. [Environment variables](#12-environment-variables)
13. [Where each result appears in the product](#13-where-each-result-appears-in-the-product)
14. [Reproduce everything from scratch](#14-reproduce-everything-from-scratch)
15. [What tests write (spoiler: almost nothing)](#15-what-tests-write-spoiler-almost-nothing)
16. [Quick FAQ](#16-quick-faq)

---

## 1. What PhishGuard is

PhishGuard is a **full-stack, offline phishing-detection system**:

- **Two machine-learning pipelines** (one for email, one for SMS) built with scikit-learn
  that classify a message as phishing/safe (email) or spam/ham (SMS).
- **A FastAPI REST API** that serves those models, stores prediction history in SQLite, and
  exposes statistics and the measured model metrics.
- **A React web app** with a public landing site (`/`) and a five-screen application (`/app`)
  that uses the API.

It runs entirely on your machine: no cloud, no paid APIs, no internet calls at detection time.

**Measured results (held-out test sets, seed 42):**

| | Email | SMS |
|---|---|---|
| Algorithm selected | LinearSVC | LinearSVC |
| Accuracy | **98.83 %** | **98.45 %** |
| F1 (positive class) | **0.9844** | **0.9375** |
| Precision / Recall | 97.96 % / 98.93 % | 93.75 % / 93.75 % |
| ROC-AUC | 0.9992 | 0.9942 |

---

## 2. What it does (user point of view)

**Scenario A — check an email**
1. Open `http://localhost:5173/app/scanner`.
2. Choose **Email**, paste the message (or click a labelled *demo sample*), press **Analyze**.
3. The UI shows: verdict (`Phishing Email` / `Safe Email`), risk level (High/Medium/Low),
   confidence, a plain-language explanation, and the **suspicious indicators with the exact
   phrases that matched** (highlighted inside the message text).
4. The record appears in **Detection History** (metadata only — the text stays in your browser).

**Scenario B — check SMS**
Same screen, **SMS** mode (max 4,096 characters).

**Scenario C — check 50 messages at once**
`POST /api/v1/analyze/batch` with a `message_type` and a list of 1–50 messages; returns each
result plus `risk_counts`.

**Scenario D — inspect the science**
`/app/models` (Model Intelligence) shows the algorithm comparison table, F1 bars, confusion
matrix and dataset statistics — all read live from `models/metadata/*.json`.

**Scenario E — read the stats**
`/app` (Overview) shows totals, threat distribution, recent scans and API/model status from
`GET /api/v1/statistics` + `GET /health`.

---

## 3. Big picture — three layers and one data flow

```text
  ┌──────────────────── OFFLINE / ONE-TIME ────────────────────┐
  │                                                            │
  │  data/raw/*.csv|txt ──► ml/clean_data.py ──► data/processed/clean_*.csv
  │                                    └────────► reports/dataset_report.{json,md}
  │                                                            │
  │  clean_*.csv ──► ml/train_email.py ──► models/email_model.joblib
  │  ml/train_sms.py                                models/metadata/email_metadata.json
  │       │                                         reports/training_report_email.json
  │       └── same three outputs for SMS (sms_*)                       │
  └────────────────────────────────────────────────────────────┼───────┘
                                                               │  (read at runtime)
  ┌──────────────────────── RUNTIME ───────────────────────────▼───────┐
  │  Browser (React)  ◄── JSON over HTTP ──►  FastAPI (uvicorn :8000)   │
  │   /  landing                                               │       │
  │   /app 5 screens                          services/prediction_service│
  │   localStorage: previews, theme           services/indicator_service │
  │                                            services/model_loader     │
  │                                                  │                   │
  │                                   ┌──────────────┴───────────┐       │
  │                                   ▼                          ▼       │
  │                        phishguard.db (SQLite)      models/*.joblib   │
  │                        predictions table           + metadata/*.json │
  └──────────────────────────────────────────────────────────────────────┘
```

**Rule of thumb:** anything *trained* is written once by the `ml/` scripts; anything
*predicted* is written at runtime only to `phishguard.db` (metadata) and to the browser's
`localStorage` (message previews + theme).

---

## 4. Repository map

```text
PhishGuard/
├── PROJECT_REPORT.md          # formal project report (15 sections)
├── VIVA_PREPARATION.md        # viva Q&A, numbers to memorise, demo script
├── COMPLETE_PROJECT_GUIDE.md  # this file
├── RAEDME.md                  # empty 0-byte file from the initial commit (typo name)
├── .gitignore                 # ignores venv, dist, node_modules, *.csv, *.joblib, *.db, .env
├── docs/                      # empty (reserved)
├── ai/                        # empty (reserved)
│
├── backend/                   # Python API + ML  (see §5 for file-by-file)
│   ├── main.py, config.py, requirements.txt, .env.example, .gitignore
│   ├── data/{raw,processed}/  # datasets (raw never modified)
│   ├── ml/                    # cleaning + training scripts
│   ├── models/                # *.joblib artifacts + metadata/*.json
│   ├── services/              # loader, prediction, indicators, history
│   ├── api/routes/            # 5 route modules
│   ├── database/  schemas/    # SQLite layer, Pydantic models
│   ├── reports/               # dataset + training reports (JSON/MD)
│   ├── tests/                 # 37 pytest tests
│   ├── phishguard.db          # prediction history (created at first run, git-ignored)
│   └── venv/                  # virtualenv (git-ignored)
│
└── frontend/                  # React 18 + Vite 6  (see §6 for file-by-file)
    ├── index.html             # root HTML + anti-flash theme script
    ├── package.json, vite.config.js, .gitignore
    ├── public/favicon.svg
    ├── src/                   # app/, landing/, components/, lib/, styles/
    ├── dist/                  # production build (git-ignored)
    └── node_modules/          # dependencies (git-ignored)
```

**Git status of generated files**

| Tracked in git | Not in git (ignored, generated locally) |
|---|---|
| `backend/reports/*.json`, `*.md` | `backend/data/processed/*.csv` (`*.csv`) |
| `backend/models/metadata/*.json` | `backend/models/*.joblib` (`*.joblib`) |
| `backend/data/raw/SMSSpamCollection.txt` | `backend/data/raw/phishing_email_dataset.csv` (`*.csv`) |
| all source code, READMEs, docs | `backend/phishguard.db` (`*.db`), `venv/`, `dist/`, `node_modules/`, `.env` |

> ⚠️ Because `*.csv` is ignored, **a fresh clone does not contain the raw email dataset**
> (`phishing_email_dataset.csv`) — you must supply it in `backend/data/raw/` to retrain the
> email model. The SMS raw file *is* in the repo. The trained artifacts and metadata, however,
> are needed at runtime — copy them from this machine or retrain (see §14).

---

## 5. Backend — file by file

### Entry point & configuration

| File | Role |
|---|---|
| `main.py` | FastAPI app. Registers **CORS** (origins from config), a **1 MB body-size middleware** (returns 413), **exception handlers** (503 for missing model, generic 500 with no stack traces), the **lifespan** hook (creates the SQLite DB on startup and logs each model's availability), and includes the 5 routers. Logging format: `time | LEVEL | logger | message`. |
| `config.py` | **Single source of truth for paths and settings.** Every path is resolved relative to this file (`BASE_DIR`), so the backend works from any working directory. Holds dataset paths, model paths, DB path (env-overridable), CORS origins, all validation limits, privacy flag, pagination defaults, `RANDOM_SEED=42`, `TEST_SIZE=0.2`. |
| `requirements.txt` | Runtime deps (fastapi, uvicorn, scikit-learn, joblib, pandas, …) + test deps (pytest, httpx). |
| `.env.example` | Template of every environment variable (copy to `.env`). |
| `clean_datasets.py`, `save_dataset.py` | **Legacy one-off helpers** used while preparing the raw datasets (e.g. `save_dataset.py` exported `phishing_email_dataset.csv`). Not part of the serving path; `ml/clean_data.py` is the canonical cleaner. |

### `ml/` — the offline training toolbox

| File | Role | Writes |
|---|---|---|
| `clean_data.py` | Deterministic cleaning: drop empties/placeholders → drop invalid labels → drop conflicting-label texts → exact dedupe → validate. Prints a summary. | `data/processed/clean_email.csv`, `clean_sms.csv`, `reports/dataset_report.json`, `reports/dataset_report.md` |
| `preprocessing.py` | `build_vectorizer()` — the TF-IDF factory (word n-grams 1–2, lowercase, 30,000 features, `min_df=2`, `sublinear_tf`) and light text normalization that keeps URLs/punctuation/numbers. | — (code only) |
| `evaluate.py` | `compute_metrics()` — accuracy, precision, recall, F1 (positive + macro), classification report, confusion matrix, ROC-AUC; plus `score_for_positive()` (probabilities for LogReg/NB, `|margin|` for LinearSVC) and the comparison-table formatter. | — (returns dicts) |
| `train_common.py` | The **shared training routine** used by both modality scripts: split → vectorize on train only → fit 3 candidates → evaluate → pick best by **positive-class F1** → **persist 3 files** (artifact, metadata, report). See §7. | `models/*.joblib`, `models/metadata/*.json`, `reports/training_report_*.json` |
| `train_email.py` | Thin wrapper: calls `train_common` with the email dataset, positive label `Phishing Email`, and the SMS limitation/notes overridden for email. | (via `train_common`) |
| `train_sms.py` | Same for SMS, positive label `spam`, with the **"spam ≠ phishing" limitation note** embedded in metadata. | (via `train_common`) |

### `services/` — the runtime brain

| File | Role |
|---|---|
| `model_loader.py` | **Lazy, thread-safe, cached** loading of the two `.joblib` artifacts. Exposes `load_model(modality)` and `model_status()` (used by `/health`). Raises `ModelNotAvailableError` → HTTP **503** with training instructions if the file is missing/corrupt. Requests never trigger retraining. |
| `prediction_service.py` | Orchestrates one analysis: load model → `vectorizer.transform` → `predict` + margin-based confidence → run indicators → apply the **transparent risk rules** (High/Medium/Low) → build the explanation text → return the response dict. |
| `indicator_service.py` | **Rule-based signals, text-only** (URLs are never fetched). Returns `[{category, label, detail, matched}]`. Categories: `urgency`, `credential_request`, `financial_request`, `prize_or_reward`, `account_verification`, `threatening_language`, `unexpected_attachment`, `suspicious_url`, `excessive_capitalization`. Up to 3 `matched` phrases per indicator. |
| `history_service.py` | SQLite persistence: `insert_prediction`, `list_predictions` (paginated, newest first), `get_prediction`, `delete_prediction`, `aggregate_statistics`. Stores **metadata only** by default; indicator categories are JSON-serialised into `indicators_json`. |

### `api/routes/` — the HTTP surface (10 endpoints)

| File | Endpoints |
|---|---|
| `health.py` | `GET /` (API info), `GET /health` (API + DB + per-model availability/loading/error) |
| `analyze.py` | `POST /api/v1/analyze/email`, `POST /api/v1/analyze/sms`, `POST /api/v1/analyze/batch` (1–50 messages, one `message_type`) |
| `history.py` | `GET /api/v1/history?limit=&offset=`, `GET /api/v1/history/{id}`, `DELETE /api/v1/history/{id}` |
| `statistics.py` | `GET /api/v1/statistics` (totals, per-type, safe/suspicious, risk distribution, recent activity) |
| `models.py` | `GET /api/v1/models` — reads `models/metadata/*.json` and returns it (this is how the UI gets every number; nothing hardcoded) |

### `database/`, `schemas/`, `tests/`

| File | Role |
|---|---|
| `database/connection.py` | Opens/creates the SQLite file in **WAL mode**, runs the DDL on startup (`init_db()`), provides connection helpers. |
| `database/models.py` | The schema (table `predictions` + 2 indexes), the `SAFE_COLUMNS` projection (excludes `message_content`, exposes `content_stored`), and `row_to_history_item()` row mapping. |
| `schemas/prediction.py` | Pydantic request/response models — this is what produces the **422** validation errors, the length limits, and the documented response shape. |
| `schemas/common.py` | Health / history / statistics response models. |
| `tests/conftest.py` | Fixtures: **isolated temporary SQLite DB** + `TestClient`, so tests never touch real data. |
| `tests/test_*.py` | 37 tests across `test_health`, `test_prediction`, `test_batch`, `test_validation`, `test_history`, `test_statistics`, `test_models`, `test_model_unavailable`. |

---

## 6. Frontend — file by file

### Root files

| File | Role |
|---|---|
| `index.html` | Root HTML, fonts (Inter + JetBrains Mono), and the **inline anti-flash theme script** that sets `<html data-theme>` from `localStorage` (or `?theme=light|dark`) *before* first paint. |
| `vite.config.js` | Vite + React plugin, dev server on port **5173**. |
| `package.json` | Deps: react, react-dom, react-router-dom; dev: vite, @vitejs/plugin-react. Scripts: `dev`, `build`, `preview`. |
| `public/favicon.svg` | Shield favicon. |

### `src/`

| File | Role |
|---|---|
| `main.jsx` | Mounts React; imports the 4 stylesheets in order (`tokens → global → landing → app`). |
| `App.jsx` | Router: `/` → `Landing`; `/app` → `AppLayout` with nested `index` (Overview), `scanner`, `history`, `models`, `project`; `*` → redirect to `/`. |

**`src/landing/`**

| File | Role |
|---|---|
| `Landing.jsx` | Navbar (with theme toggle), Hero ("DON'T TRUST. VERIFY."), product preview, and composes `Sections.jsx`. |
| `Sections.jsx` | The remaining sections: threat/problem, how-it-works (01–05), features bento, machine-learning section (renders metrics from the API), final CTA, footer. |

**`src/app/`**

| File | Role |
|---|---|
| `AppLayout.jsx` | Sidebar shell: brand, 5 nav links, API status (`useHealth` polling), **theme toggle**, "Back to website". |
| `Overview.jsx` | Command center: totals, threat distribution bars, KPI tiles, recent scans table, API/model status card. |
| `Scanner.jsx` | The signature screen: Email/SMS modes, sender/subject/body fields, demo samples, char counter, Analyze button, verdict card, **highlighted indicators**, history shortcut, privacy note. |
| `History.jsx` | Paginated log with risk pills, preview text (from localStorage), detail view, delete. |
| `ModelIntel.jsx` | Renders `GET /api/v1/models`: per-modality cards, algorithm comparison table, F1 bars, confusion matrix, dataset statistics, disclaimers. |
| `Project.jsx` | Architecture pipeline, tech stack, team (Muhammad Abdullah Noor, Mehrab Fiaz), academic disclaimer. |

**`src/components/`** — `Logo.jsx` (shield mark), `Icons.jsx` (custom stroke icon set incl. sun/moon),
`Reveal.jsx` (scroll-reveal wrapper), `ShieldVisual.jsx` (the SVG "instrument" panel with
idle/scanning/done states), `ThemeToggle.jsx` (dark/light switch).

**`src/lib/`**

| File | Role |
|---|---|
| `api.js` | API client. `BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'`. Wraps `fetch`, throws `ApiError` with the server's `detail`, and exposes `health, models, statistics, history, deleteHistory, analyzeEmail, analyzeSms, analyzeBatch`. |
| `hooks.js` | `useReveal` (IntersectionObserver), `useHealth` (polling health), `useAsync` (loader), `timeAgo`, and **`useTheme`** (module-level theme store + `localStorage` persistence). |
| `store.js` | **`savePreview`/`getPreview`** — message previews in `localStorage` under `phishguard.previews.v1` (max 200 entries, 300 chars each), plus the labelled `SAMPLES` demo texts. |

**`src/styles/`** — `tokens.css` (design tokens + `[data-theme='light']` override),
`global.css` (reset, typography, buttons, chips, forms, tables, textures, shield visual),
`landing.css`, `app.css`.

---

## 7. How the models were trained (step by step)

### Step 0 — environment

```powershell
cd C:\Users\Admin\Desktop\PhishGuard\backend
python -m venv venv
.\venv\Scripts\pip install -r requirements.txt
```

### Step 1 — clean the datasets

```powershell
.\venv\Scripts\python.exe ml\clean_data.py
```

What happens, in order (deterministic, raw files opened read-only):

1. Load `data/raw/phishing_email_dataset.csv` (18,650 rows) and `data/raw/SMSSpamCollection.txt` (5,572 rows).
2. Drop empty / placeholder messages.
3. Drop records whose label is outside the allowed set.
4. Drop texts that appear with **conflicting labels**.
5. **Deduplicate exact texts** (this happens *before* the split → no leakage).
6. Validate (counts, labels, empties, duplicates, conflicts) and write the outputs.

**Outputs:** `data/processed/clean_email.csv` (17,521 rows), `data/processed/clean_sms.csv`
(5,158 rows), `reports/dataset_report.json` + `.md`.

### Step 2 — train (identical recipe for both modalities)

```powershell
.\venv\Scripts\python.exe ml\train_email.py     # -> email artifacts
.\venv\Scripts\python.exe ml\train_sms.py       # -> sms artifacts
```

Inside `ml/train_common.py`:

1. **Split** — stratified 80/20, `random_state = 42`, `test_size = 0.2`
   (email: 14,016 train / 3,505 test · SMS: 4,126 / 1,032).
2. **Vectorize** — `build_vectorizer()` TF-IDF: word unigrams+bigrams, lowercase,
   `max_features=30,000`, `min_df=2`, `sublinear_tf=True`.
   **`fit_transform(X_train)` only**, then `transform(X_test)` → no leakage.
3. **Train 3 candidates** on the same train matrix:
   - `MultinomialNB` with `sample_weight='balanced'`
   - `LogisticRegression(class_weight='balanced', liblinear)`
   - `LinearSVC(class_weight='balanced')`
4. **Evaluate each** on the test set: accuracy, precision, recall, F1(+), F1(macro),
   classification report, confusion matrix, ROC-AUC (decision-margin based for LinearSVC).
5. **Select** `max(f1_positive)` → both modalities chose **LinearSVC**.
6. **Persist 3 files** (this is where results become data on disk):

```python
artifact = {modality, algorithm, vectorizer, model, labels,
            positive_label, random_seed, trained_at}
joblib.dump(artifact, model_path)                       # models/<modality>_model.joblib

metadata = {modality, algorithm, positive_label, labels, trained_at,
            random_seed, test_size, dataset_file, dataset_records,
            class_distribution, train_records, test_records,
            tfidf_features, tfidf_config, best_model_metrics,
            all_candidate_metrics, selection_metric,
            environment, artifact_file, limitation_note}
metadata_path.write_text(json.dumps(metadata, indent=2))  # models/metadata/<modality>_metadata.json

report = {generated_at, modality, dataset, records, class_distribution,
          split, vectorizer, candidates, best_model, selection_metric, limitation_note}
report_path.write_text(json.dumps(report, indent=2))      # reports/training_report_<modality>.json
```

### Step 3 — serve

```powershell
python -m uvicorn main:app --reload      # http://127.0.0.1:8000  (docs at /docs)
```

On startup the lifespan hook creates `phishguard.db` and logs each model's status. Models are
loaded **lazily on first use** and cached — no retraining ever happens at runtime.

---

## 8. EVERYTHING that is saved to disk — master inventory

### A. Produced by the offline scripts (training time)

| # | Path (relative to `backend/`) | Written by | Contents | Read by | In git? |
|---|---|---|---|---|---|
| 1 | `data/raw/phishing_email_dataset.csv` | one-off (`save_dataset.py`) | 18,650 raw email rows | `ml/clean_data.py` | ❌ ignored (`*.csv`) |
| 2 | `data/raw/SMSSpamCollection.txt` | external dataset | 5,572 raw SMS rows | `ml/clean_data.py` | ✅ |
| 3 | `data/processed/clean_email.csv` | `ml/clean_data.py` | 17,521 cleaned rows (text,label) | `ml/train_email.py` | ❌ ignored |
| 4 | `data/processed/clean_sms.csv` | `ml/clean_data.py` | 5,158 cleaned rows | `ml/train_sms.py` | ❌ ignored |
| 5 | `reports/dataset_report.json` | `ml/clean_data.py` | cleaning counts: rows in/out, labels, empties, duplicates, conflicts | README, humans | ✅ |
| 6 | `reports/dataset_report.md` | `ml/clean_data.py` | same, human-readable | README, humans | ✅ |
| 7 | `models/email_model.joblib` | `ml/train_email.py` (≈1.4 MB) | `{vectorizer, model, labels, algorithm, seed, …}` | `services/model_loader.py` at runtime | ❌ ignored (`*.joblib`) |
| 8 | `models/sms_model.joblib` | `ml/train_sms.py` (≈451 KB) | same, SMS modality | `services/model_loader.py` | ❌ ignored |
| 9 | `models/metadata/email_metadata.json` | `ml/train_email.py` | **all measured metrics**, split sizes, TF-IDF config, class distribution, environment, limitation note | `GET /api/v1/models` → UI | ✅ |
| 10 | `models/metadata/sms_metadata.json` | `ml/train_sms.py` | same for SMS (+ spam≠phishing note) | `GET /api/v1/models` → UI | ✅ |
| 11 | `reports/training_report_email.json` | `ml/train_email.py` | full training report: every candidate's hyperparameters + metrics, split, best model | tests, humans | ✅ |
| 12 | `reports/training_report_sms.json` | `ml/train_sms.py` | same for SMS | tests, humans | ✅ |

### B. Produced at runtime (server)

| # | Path | Written by | When | In git? |
|---|---|---|---|---|
| 13 | `phishguard.db` | `database/connection.py` + `history_service.py` | created on server start; a row is **inserted after every analysis** | ❌ ignored (`*.db`) |
| 14 | `phishguard.db-wal`, `phishguard.db-shm` | SQLite WAL mode | while the server runs; merged into `.db` on clean close | ❌ ignored |
| 15 | stdout logs | `main.py` logging | every request / model load / error | n/a |

### C. Produced at runtime (browser)

| # | Storage | Written by | Contents | Lifetime |
|---|---|---|---|---|
| 16 | `localStorage["phishguard.previews.v1"]` | `lib/store.js` `savePreview()` | up to **200** message previews (300 chars each) keyed by `prediction_id`, so History can show text | until cleared; **never sent to the server** |
| 17 | `localStorage["phishguard.theme"]` | `useTheme` + inline script | `"light"` or `"dark"` | permanent |
| 18 | no cookies, no `sessionStorage` | — | — | — |

### D. Build / tooling output

| # | Path | Written by | In git? |
|---|---|---|---|
| 19 | `frontend/dist/` | `npm run build` (≈230 KB JS + 52 KB CSS) | ❌ ignored (`dist/`) |
| 20 | `frontend/node_modules/`, `backend/venv/`, `__pycache__/`, `.pytest_cache/` | npm / pip / pytest | ❌ ignored |
| 21 | `frontend/.next/` | leftover from an earlier tooling run | ❌ ignored (safe to delete) |
| 22 | `backend/.env` | you (copy of `.env.example`) | ❌ ignored |

---

## 9. Inside each saved file

**`models/email_model.joblib` / `sms_model.joblib`** (Python dict via Joblib)

```python
{
  "modality": "email",
  "algorithm": "LinearSVC",
  "vectorizer": <fitted TfidfVectorizer>,   # 30,000 features, fitted on train only
  "model": <fitted LinearSVC>,
  "labels": ["Phishing Email", "Safe Email"],
  "positive_label": "Phishing Email",
  "random_seed": 42,
  "trained_at": "2026-12-17T05:34:33+00:00"
}
```

**`models/metadata/email_metadata.json`** (keys, in order)

```
modality, algorithm, positive_label, labels, trained_at, random_seed, test_size,
dataset_file, dataset_records, class_distribution, train_records, test_records,
tfidf_features, tfidf_config, best_model_metrics, all_candidate_metrics,
selection_metric, environment, artifact_file, limitation_note
```

`best_model_metrics` holds `accuracy, precision, recall, f1_positive, f1_macro,
roc_auc, confusion_matrix, …`; `all_candidate_metrics` holds the same block for all three
algorithms — this is exactly what the Model Intelligence page renders.

**`reports/training_report_*.json`** — `generated_at, modality, dataset, records,
class_distribution, split{test_size, random_seed, stratified, train, test}, vectorizer,
candidates{<name>: {hyperparameters, metrics}}, best_model, selection_metric, limitation_note`.

**`reports/dataset_report.json`** — cleaning audit: source rows, kept/dropped counts by
reason, label counts before/after, validation checks (empties/duplicates/conflicts = 0).

---

## 10. Runtime data: the SQLite database

- **File:** `backend/phishguard.db` (path configurable via `PHISHGUARD_DB_PATH`).
- **Created:** automatically on server start by `init_db()` — you never run SQL by hand.
- **Mode:** WAL (`phishguard.db-wal`, `-shm` sidecars appear while running).

**Schema** (`database/models.py`):

```sql
CREATE TABLE IF NOT EXISTS predictions (
    id              TEXT PRIMARY KEY,              -- UUID prediction_id
    message_type    TEXT NOT NULL CHECK (message_type IN ('email','sms')),
    predicted_label TEXT NOT NULL,                 -- 'Phishing Email'|'Safe Email'|'spam'|'ham'
    risk_level      TEXT NOT NULL CHECK (risk_level IN ('Low','Medium','High')),
    confidence      REAL NOT NULL CHECK (confidence BETWEEN 0.0 AND 1.0),
    indicator_count INTEGER NOT NULL DEFAULT 0,
    indicators_json TEXT NOT NULL DEFAULT '[]',    -- categories + labels + matched phrases
    message_content TEXT,                          -- NULL unless PHISHGUARD_STORE_MESSAGE_CONTENT=true
    created_at      TEXT NOT NULL                  -- ISO timestamp
);
CREATE INDEX idx_predictions_created_at   ON predictions (created_at DESC);
CREATE INDEX idx_predictions_message_type ON predictions (message_type);
```

**When rows are written:** one `INSERT` after every successful `POST /api/v1/analyze/*`
(including each item of a batch). `GET`/`DELETE` only read/remove.
**What is never written:** full message text by default — the API returns
`content_stored: false` to prove it, and the test suite asserts it.

**Aggregations (not stored, computed on demand):** `GET /api/v1/statistics` runs SQL
`COUNT/GROUP BY` for totals, per-type counts, safe/suspicious split, risk distribution and
recent-24h activity.

---

## 11. Data saved in the browser (not on the server)

| Key | Writer | Reader | Notes |
|---|---|---|---|
| `phishguard.previews.v1` | `lib/store.js` → `savePreview(id, text)` after each analysis | `History.jsx` → `getPreview(id)` | JSON map `{predictionId: {text(≤300), at}}`; capped at **200** entries with LRU-style eviction; **privacy: text never leaves the browser** |
| `phishguard.theme` | `ThemeToggle` → `useTheme` → `commitTheme()`; also the inline script when `?theme=` is present | inline script in `index.html` (pre-paint) | `"light"` / `"dark"` |

Nothing else persists: no cookies, no tokens, no server-side sessions (the API is stateless).

---

## 12. Environment variables

All optional — defaults live in `backend/config.py`; copy `.env.example` → `.env`.

| Variable | Default | Effect |
|---|---|---|
| `PHISHGUARD_CORS_ORIGINS` | `localhost:3000, 5173, 4173` (+127.0.0.1) | comma-separated browser origins allowed to call the API |
| `PHISHGUARD_DB_PATH` | `backend/phishguard.db` | where the SQLite history is stored |
| `PHISHGUARD_STORE_MESSAGE_CONTENT` | `false` | `true` stores full message text in SQLite (sensitive!) |
| `PHISHGUARD_MAX_EMAIL_LENGTH` | `20000` | email char limit → 422 above it |
| `PHISHGUARD_MAX_SMS_LENGTH` | `4096` | SMS char limit → 422 above it |
| `PHISHGUARD_MAX_BATCH_SIZE` | `50` | batch items limit → 422 |
| `PHISHGUARD_MAX_REQUEST_BODY_BYTES` | `1000000` | raw body cap → **413** |
| `PHISHGUARD_HISTORY_DEFAULT_LIMIT` / `_MAX_LIMIT` | `20` / `100` | pagination bounds → 422 above max |
| `PHISHGUARD_RANDOM_SEED` | `42` | training reproducibility |
| `PHISHGUARD_TEST_SIZE` | `0.2` | hold-out fraction |
| `VITE_API_URL` (frontend) | `http://127.0.0.1:8000` | where the SPA sends requests |

---

## 13. Where each result appears in the product

| Data | Produced by | Served by | Shown in |
|---|---|---|---|
| Prediction (label, risk, confidence, explanation, indicators) | `prediction_service.py` | `POST /api/v1/analyze/*` | Scanner verdict card + highlighted text |
| History rows | `history_service.py` → SQLite | `GET /api/v1/history` | Detection History table |
| Totals / distributions | SQL aggregation | `GET /api/v1/statistics` | Overview KPIs, threat-distribution bars |
| **Accuracy, F1, confusion matrix, dataset stats** | `ml/train_*.py` → metadata JSON | `GET /api/v1/models` | **Model Intelligence page** + the landing ML section |
| Model/API health | `model_loader.model_status()` | `GET /health` | Overview status card + sidebar "API CONNECTED" |
| Message previews | browser only | — | Detection History preview column |
| Theme choice | browser only | — | applied pre-paint on every page load |

---

## 14. Reproduce everything from scratch

```powershell
# 1. environment
cd C:\Users\Admin\Desktop\PhishGuard\backend
python -m venv venv
.\venv\Scripts\pip install -r requirements.txt

# 2. (only if data/processed/ is missing) clean the raw datasets
.\venv\Scripts\python.exe ml\clean_data.py

# 3. train — writes 6 files (3 per modality)
.\venv\Scripts\python.exe ml\train_email.py
.\venv\Scripts\python.exe ml\train_sms.py

# 4. verify the numbers against the repo
#    models/metadata/email_metadata.json  -> 0.9844 F1, 0.9883 accuracy
#    models/metadata/sms_metadata.json    -> 0.9375 F1, 0.9845 accuracy

# 5. tests (37) — use an isolated temp DB, they write nothing permanent
.\venv\Scripts\python.exe -m pytest -q

# 6. run the API
python -m uvicorn main:app --reload        # Swagger: http://127.0.0.1:8000/docs

# 7. frontend (separate terminal)
cd ..\frontend
npm install
npm run dev                                # http://localhost:5173
npm run build                              # -> frontend/dist/
```

Deleting `phishguard.db` is always safe — it only holds history (it is recreated on start).

---

## 15. What tests write (spoiler: almost nothing)

| Suite | Command | Output location |
|---|---|---|
| 37 pytest tests | `.\venv\Scripts\python.exe -m pytest -q` | stdout; uses a **temporary** DB in a temp dir, deleted after the run |
| 122 live E2E checks | `python <temp>\phishguard_e2e.py` (needs the server running) | stdout; exercises real endpoints, writes normal history rows only |
| 6 routes / 17 modules static checks | PowerShell/Node scripts | stdout |
| 12 render checks (6 pages × 2 themes) | headless Chrome `--dump-dom` | stdout; fresh temp browser profile per page, deleted after |
| Theme + 480 px overflow harnesses | headless Chrome on temporary `public/*.html` | stdout; the harness files are deleted afterwards |

No test modifies a dataset, a model artifact or the committed reports.

---

## 16. Quick FAQ

**Q: Where are the accuracy/F1 numbers stored?**
In `backend/models/metadata/email_metadata.json` and `sms_metadata.json` (written by
`ml/train_*.py`), served by `GET /api/v1/models`, rendered by `ModelIntel.jsx`. The fuller
training reports (all three algorithms) are in `backend/reports/training_report_*.json`.

**Q: Where is a prediction saved when I click Analyze?**
One row in `backend/phishguard.db` → table `predictions` (metadata only). The text preview is
saved separately in your browser's `localStorage`.

**Q: Where does the model itself live?**
`backend/models/email_model.joblib` and `sms_model.joblib` — loaded once, lazily, into RAM
by `services/model_loader.py`.

**Q: Does anything go to the internet?**
No. Detection is fully offline; the only network traffic is browser ↔ `127.0.0.1:8000`.
URLs inside messages are analysed as text and never fetched.

**Q: Why are the datasets not in git?**
The root `.gitignore` excludes `*.csv` (and `*.joblib`) so 100 MB of data and binary models
never bloat the repo. The SMS raw file (`.txt`) and all JSON results are committed.

**Q: Is my message text ever uploaded?**
No — the backend refuses to store it by default, the API response reports
`content_stored: false`, and tests assert it.

**Q: Where do I change a limit (max length, batch size, DB path)?**
`backend/config.py` defaults, overridable via `.env` (see §12).

**Q: What is saved between runs?**
Datasets, reports, metadata, joblib artifacts, `phishguard.db`, and the two browser
`localStorage` keys. Nothing else.
