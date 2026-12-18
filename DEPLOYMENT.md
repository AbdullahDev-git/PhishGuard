# DEPLOYMENT.md — Deploying PhishGuard (free, live URL)

> **Target:** Render free web service, **one service, one URL**.
> FastAPI serves both the REST API *and* the built React app (`frontend/dist`),
> so there is no CORS setup and no second host.
>
> **Cost:** $0. **History:** SQLite resets on each redeploy (accepted — it is a demo log).
> **Models:** kept out of git; downloaded at build time from a GitHub Release.

---

## What the code now does (already committed)

| Change | File | Why |
|---|---|---|
| Serves `frontend/dist` when it exists: `/assets/*` static mount + guarded SPA catch-all | `backend/main.py` | Single-service hosting. Registered **after** all API routes, so `/docs`, `/health`, `/api/v1/*` are never shadowed. Unknown `api/*`/`docs*` paths still return JSON **404**, everything else returns `index.html` (client routes like `/app/scanner` work on refresh). Path-traversal guarded. |
| `GET /` content negotiation | `backend/api/routes/health.py` | Browsers (`Accept: text/html`) get the landing page; API clients, tests, curl and Render's health check (`Accept: */*`) still get the JSON API info. |
| Same-origin API base in production builds | `frontend/src/lib/api.js` | Dev keeps `http://127.0.0.1:8000`; production uses `window.location.origin`. `VITE_API_URL` still overrides both. |
| `DIST_DIR` path setting | `backend/config.py` | Points at `frontend/dist` (env-independent, resolved from `__file__`). |
| Model download at build time | `scripts/fetch_models.py` | Pulls the two git-ignored `.joblib` files from the GitHub Release `model-v1` — accepts **either** direct `.joblib` assets **or any `.zip` containing them** (auto-detected). Skips if present; fails the build with instructions if missing. |
| Build pipeline | `scripts/render_build.sh`, `render.yaml`, `.gitattributes` | pip install → `npm ci && npm run build` → fetch models; Blueprint config with health check `/health` and `PYTHON_VERSION=3.14.6`. |

**Verified locally before push:** 37/37 pytest · 122/122 live E2E · clean Vite build
(50 modules) · 12/12 render checks (6 pages × 2 themes) on **both** the dev server and
the production single-service setup · browser/API-client root probes · traversal guard.

---

## Step 1 — Publish the model artifacts (GitHub Release)

The two `.joblib` files are git-ignored on purpose (~1.9 MB binaries). The cloud build
downloads them from a release tag. GitHub's release-notes box rejects `.joblib`, so
**zip the two files first** — the build script accepts either layout:

**Easiest (zip):**

1. Zip the two files into one archive, e.g. `models-v1.zip`, containing:
   - `email_model.joblib`
   - `sms_model.joblib`
   
   (PowerShell, from the repo root:)
   ```powershell
   Compress-Archive -Path backend\models\email_model.joblib, backend\models\sms_model.joblib `
                    -DestinationPath models-v1.zip -Force
   ```
2. Open <https://github.com/AbdullahDev-git/PhishGuard/releases> → **Draft a new release**.
3. **Choose a tag:** pick the existing **`model-v1`** from the dropdown (do NOT create `models-v1`).
4. **Target:** `master`. **Release title:** anything (e.g. `Model artifacts v1`).
5. Scroll to the **bottom** dashed box — *"Attach binaries by dropping them here"*
   (**not** the description text box, which only accepts images/PDF) — and drop in
   `models-v1.zip`.
6. **Publish release** (must be published, not saved as draft — the build cannot see drafts).

> Direct `.joblib` assets also work if GitHub allows them in your account (names must be
> exactly `email_model.joblib` / `sms_model.joblib`); the script auto-detects whichever
> layout you used, and the zip may nest the files in a subfolder or use any zip name.
>
> The repo is public, so the build downloads assets unauthenticated.
> If you retrain the models later, upload new assets to a `model-v2` tag and update
> `RELEASE_TAG` in `scripts/fetch_models.py`.

## Step 2 — Create the Render service

1. Sign up / sign in at <https://render.com> (free account).
2. **New +** → **Blueprint** → connect your GitHub account → select **`AbdullahDev-git/PhishGuard`**.
   Render reads `render.yaml` from the repo root and creates the service automatically.
   *(Manual alternative: **New + → Web Service** → same repo → Runtime **Python** →
   Build Command `bash scripts/render_build.sh` →
   Start Command `cd backend && python -m uvicorn main:app --host 0.0.0.0 --port "$PORT"` →
   Health Check Path `/health` → Free plan.)*
3. Click **Apply / Deploy**. First build takes ~3–6 minutes
   (pip + npm ci + vite build + model download).
4. Watch the build logs. Expected stages:

   ```text
   === [1/3] Python dependencies ===
   === [2/3] Frontend build (Vite -> frontend/dist) ===
   === [3/3] Model artifacts (from GitHub Release model-v1) ===
     saved backend/models/email_model.joblib (1,405,314 bytes)
     saved backend/models/sms_model.joblib (462,055 bytes)
   Build complete.
   ```

5. When the deploy succeeds you get a URL like
   **`https://phishguard-xxxx.onrender.com`** — that is your live project.

## Step 3 — Verify the live deployment

Open the URL in a browser (you should see the landing page), then check:

| Check | Expected |
|---|---|
| `/` in a browser | PhishGuard landing page (HTML) |
| `/app/scanner` (refresh works) | Scanner screen loads |
| `/health` | JSON, `"status": "ok"`, both models `"available": true` |
| `/docs` | Swagger UI |
| `curl https://<your-url>/` (or Postman) | JSON API info (`"name": "PhishGuard API"`) |
| Analyze a demo sample | Verdict + indicators render; row appears in Detection History |

## Troubleshooting

| Symptom | Fix |
|---|---|
| Build fails at `[3/3]` with *"could not fetch the model artifacts"* | The GitHub Release from Step 1 is missing, still a **draft**, has the wrong tag, or has neither a matching `.joblib` nor a `.zip` containing them. Publish tag `model-v1` with the zip attached, then **Manual Deploy → Clear build cache & deploy**. The build log prints exactly which files it could not find. |
| Build fails installing Python packages | Set env var `PYTHON_VERSION` to `3.14.6` (must be fully qualified). Service default is currently `3.14.10`, which should also work. |
| Build fails at `npm ci` / vite | Check the Node error in logs; the Python runtime includes Node. Re-run after fixing `frontend/package-lock.json` sync (`npm install` locally, commit the lock). |
| Site loads but scanning says *"Backend unreachable"* | Deploy succeeded but models are missing → `/health` will show `"available": false`. Fix the release assets and redeploy. |
| First page load takes 30–60 s | Normal: Render **free** services spin down after ~15 min idle and wake on the next request. |
| History is empty after a redeploy | Expected — the SQLite file lives on the ephemeral filesystem (accepted for the free tier). |
| Port/binding errors in logs | Never hardcode the port; the start command uses Render's `$PORT` (already handled in `render.yaml`). |

## Environment variables (all optional)

| Variable | Default | Notes |
|---|---|---|
| `PYTHON_VERSION` | `3.14.6` (set in `render.yaml`) | Render-only, build time |
| `PHISHGUARD_DB_PATH` | `backend/phishguard.db` | Ephemeral on Render |
| `PHISHGUARD_CORS_ORIGINS` | localhost dev origins | Not needed on Render (same origin) |
| `PHISHGUARD_STORE_MESSAGE_CONTENT` | `false` | Keep `false` — privacy |
| `VITE_API_URL` | unset | Only for split hosting; same-origin by default |

## Local development (unchanged)

```powershell
# terminal 1
cd backend; python -m uvicorn main:app --reload     # API on :8000
# terminal 2
cd frontend; npm run dev                            # UI on :5173
```

The presence of `frontend/dist` does not affect the dev workflow: Vite serves its own
bundle on 5173, and the API keeps returning JSON to API clients on 8000.
