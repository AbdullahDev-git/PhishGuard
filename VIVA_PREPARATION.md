# PhishGuard — Viva Voce Preparation

A single file to prepare for the project defence: memorise the numbers, rehearse the
answers, and know exactly what to show the examiner.

**Companion document:** [`PROJECT_REPORT.md`](PROJECT_REPORT.md) (full report).
**Use this file in order:** §1 pitch → §2 numbers → §3 demo → §4 Q&A → §5 gotchas → §6 checklist.

---

## 0. How to answer any viva question

Use this four-step frame every time — it works even when you don't know the answer well:

1. **Direct answer** in one sentence (no waffling).
2. **Why** — the reasoning or trade-off behind it.
3. **Evidence** — a number, file name or test from this project.
4. **Limitation** (if relevant) — shows you understand the boundary.

If you truly don't know: say *"I'm not certain — my best guess is X, because Y"* rather than
guessing wildly. Examiners reward honesty; this project's whole theme is honesty about metrics.

---

## 1. The 60-second pitch (memorise verbatim)

> "PhishGuard is a full-stack phishing detection system for **emails and SMS**. I built it
> with **two independent scikit-learn pipelines** — each one cleans its dataset, extracts
> **TF-IDF features**, trains **three algorithms**, and selects the best by **positive-class
> F1**. Both pipelines selected **LinearSVC**: email reached **98.83 % accuracy with an F1 of
> 98.44 %**, SMS reached **98.45 % accuracy with a spam F1 of 93.75 %**, both on a fixed
> stratified 80/20 split with seed 42.
>
> On top of that sits a **FastAPI REST API** with ten endpoints — analysis, batch, history,
> statistics and model metadata — with strict validation, a 1 MB body limit, CORS restricted
> to our frontend, and **privacy by default: message text is never stored**.
>
> The frontend is a **React + Vite** app with a public landing site and five working screens,
> including a **Model Intelligence** page that renders the *actual* metadata files from disk,
> and a **dark/light theme** driven entirely by CSS tokens.
>
> Everything is verified: **37 pytest tests, 122 live end-to-end checks, and 12 headless
> browser render checks — around 196 automated checks with zero defects.**"

⏱ Rehearse until you can say it in < 60 seconds, calm and flat.

---

## 2. Numbers you MUST memorise

### 2.1 Headline metrics

| | Email model | SMS model |
|---|---|---|
| Selected algorithm | **LinearSVC** | **LinearSVC** |
| **Accuracy** | **98.83 %** (0.9883) | **98.45 %** (0.9845) |
| **F1 (positive class)** | **98.44 %** (0.9844) | **93.75 %** (0.9375) |
| Precision (positive) | 97.96 % | 93.75 % |
| Recall (positive) | 98.93 % | 93.75 % |
| F1 (macro) | 0.9875 | 0.9643 |
| ROC-AUC | 0.9992 | 0.9942 |
| Dataset (cleaned) | 17,521 rows | 5,158 rows |
| Train / test | 14,016 / 3,505 | 4,126 / 1,032 |
| Class balance | 62.7 % safe / 37.3 % phishing | 87.6 % ham / 12.4 % spam |

### 2.2 All three algorithms (be ready to compare)

**Email — F1(+):** MultinomialNB 0.9749 → LogisticRegression 0.9803 → **LinearSVC 0.9844 ✅**
**SMS — F1(spam):** MultinomialNB 0.8763 → LogisticRegression 0.9132 → **LinearSVC 0.9375 ✅**

Accuracy for the same three: email 0.9812 / 0.9852 / **0.9883**; SMS 0.9661 / 0.9777 / **0.9845**.

### 2.3 Confusion matrices (test set)

**Email** — labels `[Phishing, Safe]`, 3,505 test messages:

| | Pred. Phishing | Pred. Safe |
|---|---|---|
| **Actual Phishing** (1,309) | **1,295** TP | **14** FN (missed phishing) |
| **Actual Safe** (2,196) | **27** FP (false alarm) | **2,169** TN |

**SMS** — labels `[ham, spam]`, 1,032 test messages:

| | Pred. ham | Pred. spam |
|---|---|---|
| **Actual ham** (904) | **896** TN | **8** FP |
| **Actual spam** (128) | **8** FN | **120** TP |

*Derived checks you may be asked for:* email recall = 1295/1309 = 98.93 %; email precision =
1295/(1295+27) = 97.96 %; spam F1 = 2·0.9375·0.9375/(0.9375+0.9375) = 93.75 %.

### 2.4 Settings & constants

| Setting | Value |
|---|---|
| Split | stratified **80/20**, `random_state = 42` |
| TF-IDF | unigrams + bigrams, lowercase, `max_features = 30,000`, `min_df = 2`, `sublinear_tf = True`, fit **on train only** |
| Class handling | `class_weight='balanced'` (LogReg, LinearSVC); balanced sample weights for NB |
| Selection metric | **F1 on the positive class** (phishing / spam) |
| Raw → clean email | 18,650 → **17,521** rows |
| Raw → clean SMS | 5,572 → **5,158** rows |
| Risk rules | High = malicious AND (confidence ≥ 0.85 OR ≥ 3 indicators); Medium = malicious otherwise OR safe with ≥ 3 indicators; else Low |
| Limits | email ≤ 20,000 chars, SMS ≤ 4,096 chars, batch 1–50, body ≤ 1 MB (413) |
| Tests | **37** pytest · **122** live E2E · **23** static · **12** render (6 pages × 2 themes) ≈ **196** |
| Team | **Muhammad Abdullah Noor**, **Mehrab Fiaz** |

### 2.5 Flashcard drill (cover the right column)

| Question | Answer |
|---|---|
| Best email F1? | 0.9844 (LinearSVC) |
| Best SMS F1? | 0.9375 (LinearSVC) |
| Email test size? | 3,505 |
| SMS test size? | 1,032 |
| Seed? | 42 |
| Feature count? | 30,000 TF-IDF |
| Why not accuracy for selection? | Class imbalance (12.4 % spam) inflates accuracy |
| Phishing missed by the email model? | 14 of 1,309 |
| Does the backend store message text? | No, by default (`PHISHGUARD_STORE_MESSAGE_CONTENT=false`) |
| Where do UI metrics come from? | `GET /api/v1/models` → `models/metadata/*.json` |

---

## 3. Two-minute live demo (run-of-show)

Prepare this exact sequence; practise it twice before the defence.

1. **Show it running.** Two terminals already up:
   `python -m uvicorn main:app --reload` (backend) and `npm run dev` (frontend).
2. **Swagger** at `http://127.0.0.1:8000/docs` → show the endpoint list.
3. **POST `/api/v1/analyze/email`** with a phishing-looking message → point at
   `predicted_class`, `risk_level`, `confidence`, and each `indicators[].matched` phrase.
4. **POST `/api/v1/analyze/sms`** with a normal message → `ham`, `risk_level: Low`.
5. **Open the app** → `/app/scanner`, paste the same message, press **Analyze** →
   the verdict card, indicators highlighted inside the message, "stored locally" note.
6. **Detection History** → new record appeared, delete it → shows DELETE works.
7. **Model Intelligence** → the algorithm comparison table and confusion matrix, then say:
   *"these numbers are read from `models/metadata/*.json` on disk — nothing in the UI is
   hardcoded"* (optionally show the JSON file).
8. **Toggle dark → light** in the sidebar → *"the whole palette is CSS tokens; the choice
   persists in localStorage and is applied before React boots."*
9. **Land on the limits:** *"this is an offline, dataset-bound detector; the SMS model is a
   spam detector, and confidence is uncalibrated."*

Keep messages short; if something fails, fall back to the stored history/metadata — never
stall.

---

## 4. Q&A bank by topic

### 4.1 Project & motivation

**Q: What does your project do?**
Detects phishing emails and suspicious/spam SMS: ML classification + rule-based risk level +
matched-phrase indicators + explanation, via a REST API and a React UI. Runs fully offline.

**Q: Why did you choose this problem?**
Phishing is the dominant initial access vector and it only needs one careless click; a local,
explainable, testable detector is a good fit for a project where we must show *measured*
results rather than claims.

**Q: What was the hardest part?**
Choosing an honest evaluation protocol — deduplicating before splitting, fitting TF-IDF on
train only, and selecting by positive-class F1 instead of accuracy — and then building a test
suite (≈196 checks) that proves the API, privacy rules and UI all behave as documented.

**Q: What is your individual contribution?** *(team question — prepare your own truthful answer)*
Be ready to state which parts *you* wrote (e.g. "I built the ML pipelines and evaluation;
my partner built the API routes and frontend", or your real split) and to describe one
bug you personally found and fixed. Never claim joint work as solely yours, and never
disclaim work you did.

### 4.2 Datasets & cleaning

**Q: Which datasets did you use?**
`phishing_email_dataset.csv` (18,650 raw → 17,521 clean, labelled Safe/Phishing) and the
**SMS Spam Collection** (5,572 raw → 5,158 clean, ham/spam).

**Q: Why did rows disappear during cleaning?**
Empty/placeholder messages, invalid labels, conflicting labels for the same text, and exact
duplicates. Cleaning is deterministic (`ml/clean_data.py`) and raw files are never modified;
it writes `reports/dataset_report.json` showing 0 empties, 0 conflicts, 0 duplicates.

**Q: Why deduplicate *before* the split?**
Because deduplicating after splitting lets the same message appear in both train and test —
that is leakage and it inflates metrics.

**Q: The SMS classes are imbalanced — what did you do?**
Class-balanced weighting during training and **model selection by spam-class F1**, not
accuracy. Even so, accuracy on SMS (98.45 %) is a weaker signal than the spam F1 (93.75 %).

**Q: Is "spam" the same as "phishing"?**
No. The SMS dataset is general spam (junk/marketing/scams). We explicitly document that the
SMS model is a **spam/suspicious-SMS detector**, not a validated phishing detector — in the
metadata, the API and the UI disclaimer.

### 4.3 Machine-learning concepts

**Q: What is TF-IDF?**
Term Frequency–Inverse Document Frequency: it weights each word by how often it appears in a
document (TF) against how rare it is across the corpus (IDF). Common words like "the" get
low weight; rare, discriminative terms ("suspended", "verify") get high weight. It converts
text into a sparse numeric matrix that linear models can learn from.

**Q: Why unigrams + bigrams?**
Bigrams capture phrases whose meaning differs from their words — "verify your password",
"account suspended". Unigrams keep single strong signals ("urgent").

**Q: Why `min_df=2`, `sublinear_tf`, `max_features=30,000`?**
`min_df=2` drops terms appearing once (noise/typos); `sublinear_tf` applies log scaling so a
word repeated 50 times doesn't dominate; `max_features` caps the vocabulary at 30,000 for
memory and speed.

**Q: Why keep URLs, punctuation and numbers instead of stripping them?**
They are phishing signals themselves — `http://192.168.1.10/login`, `!!!`, `£1,000` are
informative. Over-normalising destroys exactly what we want to detect.

**Q: Why not deep learning / transformers?**
Classical TF-IDF + linear models are fast, interpretable, need no GPU, train in seconds on
this data, and are hard to beat on small-to-medium text corpora. Given the scope (offline,
reproducible, testable), they were the right trade-off. *If pushed:* a fine-tuned transformer
is the obvious future experiment, with the cost of data and compute.

**Q: Compare Naive Bayes, Logistic Regression and Linear SVM.**
- **MultinomialNB:** probabilistic, very fast, assumes independent features — a strong
  baseline (email F1 0.9749).
- **LogisticRegression:** linear, gives calibrated-ish probabilities, balanced class weights
  (email F1 0.9803).
- **LinearSVC:** maximum-margin classifier on sparse TF-IDF; usually the best text
  classifier in this setting — it won on **both** datasets (0.9844 / 0.9375).

**Q: Why LinearSVC over LogisticRegression when LogReg gives probabilities?**
It scored higher on our actual selection metric on both datasets (email +0.0041 F1, SMS
+0.0243 F1). We accepted the trade-off that SVC has no `predict_proba`, so confidence is
derived from the decision margin and is **uncalibrated** — which we document.

**Q: What is the decision margin / confidence for LinearSVC?**
SVC outputs a signed distance from the hyperplane. We take `|margin|`, pass it through a
logistic transform to get a 0–1 "confidence". It is a **score, not a probability** — a value
of 0.72 does not mean a 72 % chance of phishing.

**Q: Why is accuracy a bad selection metric here?**
Because of imbalance: predicting "ham" for every SMS would give 87.6 % accuracy while
catching zero spam. F1 on the positive class balances precision (false alarms) and recall
(misses).

**Q: Define precision and recall for this project.**
- Precision(+) = of the messages we *flagged* as phishing, how many really were → we got
  97.96 % (email).
- Recall(+) = of all real phishing, how many we caught → 98.93 % (email).
- F1 = harmonic mean of the two = 98.44 %.

**Q: What is macro F1 vs positive-class F1?**
Macro F1 averages F1 over both classes; positive-class F1 only concerns the class we care
about (phishing/spam). We *select* on positive F1 but *report* both.

**Q: What is ROC-AUC?**
The area under the ROC curve — how well the model separates classes across all thresholds.
0.9992 (email) means a random phishing message is ranked above a random safe one 99.92 % of
the time. It is threshold-independent, unlike accuracy/F1.

**Q: What is a stratified split?**
Each split preserves the original class proportions, so the test set has the same ~37 %
phishing / ~12.4 % spam share as the full data — important for small or imbalanced classes.

**Q: What is data leakage and how did you prevent it?**
Using information from the test set during training. Prevented by: deduplicating *before*
splitting, fitting the TF-IDF vectorizer on train only, and selecting the algorithm using
train-side cross-evaluation rather than peeking at test results repeatedly.

**Q: Why a fixed seed of 42?**
Reproducibility — the same split and the same reported numbers every run, which is essential
when the claim is "measured, not estimated".

**Q: Did you cross-validate?**
No — we use a single stratified 80/20 hold-out, and we say so in the limitations. K-fold with
confidence intervals is listed as future work. *(Do not claim CV if you didn't do it.)*

**Q: How would you improve the model?**
Character n-grams for obfuscated URLs, probability calibration, k-fold CV, a phishing-labelled
SMS corpus, feature-selection experiments, and periodic re-evaluation on fresh data (drift).

### 4.4 Backend & API

**Q: Why FastAPI?**
Automatic Pydantic validation, async support, built-in Swagger/OpenAPI docs, type-hint driven
schemas, and simple integration with scikit-learn models.

**Q: Walk me through what happens when `/api/v1/analyze/email` is called.**
1. Pydantic validates the payload (empty → 422, >20,000 chars → 422, >1 MB body → 413).
2. `model_loader` returns the cached `{vectorizer, model}` (loaded lazily once; 503 with
   training instructions if missing).
3. Text → TF-IDF → `predict` + margin-based confidence.
4. `indicator_service` runs keyword/regex rules **on the text only** (URLs never fetched)
   and returns categories + matched phrases.
5. `prediction_service` combines them with the transparent risk rules.
6. History row written to SQLite (**metadata only**), response returned with a UUID
   `prediction_id` and ISO timestamp.

**Q: How is the model loaded? Is it retrained on requests?**
No. Loaded once, lazily, cached in memory, guarded for thread safety. Training is a separate
offline step (`ml/train_email.py`, `ml/train_sms.py`).

**Q: Why is email models' vectorizer stored inside the same `.joblib` as the classifier?**
Because a model and its vectorizer are one unit — keeping them in a single artifact makes it
structurally impossible to apply the wrong vectorizer to a message.

**Q: Why SQLite?**
Zero-configuration, a single file, WAL mode for concurrent reads, parameterised SQL, easy to
inspect in a viva. For multi-user production we'd move to Postgres (listed in future work).

**Q: What status codes can your API return, and when?**
422 validation (empty, too long, bad batch, bad params) · 413 body > 1 MB · 404 unknown id or
path · 503 model unavailable (with training instructions) · 500 generic (no stack traces) ·
200 success.

**Q: Explain your risk-level rules.**
High = model says malicious AND (confidence ≥ 0.85 OR ≥ 3 indicator categories);
Medium = model says malicious with weaker evidence, OR model says safe but ≥ 3 indicators
fired; Low = everything else. They are printed in the README and shown in the UI so the
behaviour is auditable.

**Q: Are the indicators part of the model?**
No — they are separate, rule-based signals returned in their own field. They never change the
model's prediction; they only adjust the displayed risk level. This separation is deliberate
so a keyword match is never mistaken for a model decision.

**Q: How do you handle concurrency / performance?**
Cached in-memory models (no per-request file I/O), SQLite WAL for concurrent reads,
parameterised queries, and a 1 MB cap to bound memory. Load tests weren't run — be honest.

**Q: What does `/api/v1/models` return and why does it exist?**
Training metadata and **measured** metrics (algorithm, seed, split sizes, per-algorithm
precision/recall/F1/AUC, confusion matrix, dataset stats) read from
`models/metadata/*.json`. The UI renders these, so no number in the frontend is hardcoded.

### 4.5 Security, privacy, frontend, testing

**Q: How do you protect user data?**
Message text is **not stored** by default; only metadata (label, risk, confidence, indicator
categories, timestamp). History/stats responses never expose content unless explicitly
enabled. All SQL is parameterised, the DB file is git-ignored, and the UI keeps previews in
browser `localStorage` only.

**Q: What is CORS and what did you configure?**
Cross-Origin Resource Sharing — which browsers may call the API. We allow only the Vite
origins (`localhost:5173`, `4173`, `3000`) and reject others; preflight behaviour is covered
by tests.

**Q: How is the frontend built?**
React 18 + Vite 6, custom CSS design system — no UI or chart libraries. A landing site at `/`
and five app screens at `/app`. All data comes from the API; metrics come from
`GET /api/v1/models`.

**Q: How does the dark/light theme work?**
All colours are CSS custom properties in `styles/tokens.css`. Light mode is a
`[data-theme='light']` override plus `*-rgb` channels, so one variable change re-tints every
glow, line and grid. The toggle stores `phishguard.theme` in `localStorage`, and an inline
script in `index.html` applies it **before first paint** to avoid a flash. The shield panel is
pinned dark in both themes by re-declaring the dark tokens inside its scope.

**Q: How did you test?**
- **37 pytest** tests — endpoints, limits, risk rules, privacy, statistics invariants,
  models endpoint == files on disk, CORS.
- **122 live E2E** checks against a running server (real predictions, batch, boundaries,
  data flow, dataset row counts, byte-identical metadata, API contract).
- **12 headless-Chrome render checks** — 6 pages × 2 themes, zero JS errors.
- Toggle harness (click → persist → restore) and a 480 px overflow harness.
- Tests use an isolated temporary database, never real data.

**Q: What is the biggest bug you found?**
*(Prepare a real one — e.g. Chrome profile-locking causing false render failures, a CSV field
limit in a test, or CORS origin handling — explain what you observed, the root cause, and the
fix. Honest, specific stories score highly.)*

### 4.6 Limitations & future work

**Q: What are the limitations?** (answer quickly and confidently — it's a strength)
1. SMS model = spam detector, not phishing (dataset scope).
2. Metrics bound to the source datasets' annotations, not a live threat feed.
3. Single hold-out split → no confidence intervals.
4. LinearSVC confidence is uncalibrated.
5. Indicators are simple keyword/regex signals — a match is a signal, not proof.
6. No dynamic analysis: URLs are never fetched.
7. Local, single-user: no auth, no multi-tenancy.

**Q: Would you deploy this as-is?**
No. Before production we'd add calibration, k-fold evaluation on fresh labelled data,
authentication, Postgres, monitoring/drift alerts, and continuous tests in CI.

---

## 5. Gotcha questions (and the safe answer)

| Gotcha | Safe answer |
|---|---|
| *"98 % looks too good — is it overfitting or leakage?"* | Fair question. We deduplicated before splitting and fit TF-IDF on train only, so leakage is controlled. The realistic explanation is that the datasets are clean, curated and stylistically separable — real inbox performance would be lower, which is exactly why we state the metrics are annotation-bound. |
| *"So your tool is 98 % accurate in the real world?"* | No — 98.83 % is accuracy on a held-out test set drawn from the same dataset. We deliberately avoid claiming real-world accuracy. |
| *"Confidence 0.72 — what does that mean?"* | It's the logistic transform of the SVM decision margin: a ranking score, not a calibrated probability. |
| *"Spam ≠ phishing, right?"* | Correct, and we say so everywhere: metadata, API docs, UI disclaimer and the README. |
| *"Isn't 1 MB body limit arbitrary?"* | It's a deliberate denial-of-service/memory bound; per-message limits (20k/4,096 chars) do the real validation work. |
| *"Did AI write your code?"* | Be honest about your tooling and, more importantly, explain what *you* designed and verified: the evaluation protocol, the metric choices, and the test suite that proves behaviour. |
| *"What if someone bypasses the UI and calls the API?"* | Validation, limits and error contracts are enforced server-side (Pydantic + route checks), not in the UI; CORS additionally restricts browser origins. |
| *"Why is there no authentication?"* | Scope: local, single-user project. We list auth/multi-tenancy as future work rather than pretending it exists. |
| *"What does your system do with a URL in a message?"* | Inspects it as **text only** (scheme, raw IP, http not https, look-alike domain) — it never fetches or opens it. |
| *"Prove your metrics aren't hardcoded."* | Show `models/metadata/*.json` on disk, then `GET /api/v1/models`, then the Model Intelligence page rendering those values. |

---

## 6. Day-before checklist

- [ ] Read `PROJECT_REPORT.md` §7 (results) aloud once.
- [ ] Say the 60-second pitch (§1) three times without notes.
- [ ] Drill the flashcards (§2.5) until instant.
- [ ] Rehearse the demo (§3) end-to-end twice, including a deliberate failure path.
- [ ] Run the full suites and note the counts: `pytest -q` → 37 passed; live E2E → 122/122;
      `npm run build` → 0 warnings.
- [ ] Start both servers and confirm Swagger loads and `API CONNECTED` shows in the UI.
- [ ] Write your personal contribution statement (§4.1) — 4 sentences, truthful.
- [ ] Prepare one real bug story (§4.5) — observation → root cause → fix.
- [ ] Review §13 limitations until you can list all 7 from memory.
- [ ] Decide what you will say if asked something you don't know (use the §0 frame).

**Viva-day kit:** repo cloned/runnable, both servers running, Swagger open, `PROJECT_REPORT.md`
available, and the numbers in §2 written on a small cheat sheet you may be allowed to keep.

---

## 7. Glossary (quick definitions)

- **Precision** — of everything flagged positive, how much was correct.
- **Recall** — of all real positives, how many were caught.
- **F1** — harmonic mean of precision and recall; balances misses vs false alarms.
- **Macro F1** — F1 averaged over both classes.
- **ROC-AUC** — threshold-independent ranking quality between classes.
- **Stratified split** — split that preserves class proportions.
- **Data leakage** — test information used during training; inflates metrics.
- **TF-IDF** — sparse term-weighting scheme: rare, document-specific terms weigh more.
- **Bigram** — a two-word token ("verify your").
- **`class_weight='balanced'`** — penalises errors on the minority class more heavily.
- **Hyperplane / margin** — the separating boundary in feature space; SVM maximises it.
- **Calibration** — whether a score 0.7 really means 70 % (LinearSVC's score is not calibrated).
- **WAL** — SQLite write-ahead logging, allowing concurrent reads with writes.
- **CORS** — browser rule governing which origins may call an API.
- **Pydantic** — FastAPI's schema/validation layer (422 responses come from it).
- **Joblib** — Python serializer used for the `{vectorizer, model}` artifacts.
