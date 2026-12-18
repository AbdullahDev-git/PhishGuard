# DEPLOYMENT.md — Deploying PhishGuard (free, live URL)

> **Primary target: Vercel** (free Hobby plan, **no credit card**, no sleep for the
> frontend, serverless Python function for the API) — one repo, one URL.
>
> **Alternative: Render** free web service (`render.yaml` + `scripts/render_build.sh`
> still in the repo — see the appendix at the bottom).
>
> **Cost:** $0 either way. **History:** SQLite resets on each redeploy/cold instance
> (accepted — it is a demo log). **Models:** kept out of git; downloaded at build time
> from the GitHub Release `model-v1`.

---

## What the code now does (already committed)

| Change | File | Why |
|---|---|---|
| **Vercel entrypoint** — re-exports the FastAPI app with `backend/` on `sys.path` | `app.py` (repo root) | Vercel's Python runtime loads a root entry file (`app.py`) and runs the whole FastAPI app as **one function**; FastAPI's router matches every path itself. |
| **Vercel project config** — build command, static output, bundle include/exclude | `vercel.json` | Builds the React app to `frontend/dist` (served as static files), fetches models at build time, keeps the function bundle < 500 MB (excludes `node_modules`, `venv`, tests, data). |
| **Root `requirements.txt`** | `requirements.txt` | Vercel detects the FastAPI preset from this file (mirror of `backend/requirements.txt` — keep in sync). |
| **Python version pin** | `.python-version` | `3.14` — matches the verified local environment. |
| **Build pipeline** | `scripts/vercel_build.sh` | pip install → `npm ci && npm run build` → fetch models. Called by `vercel.json`; dry-runnable locally. |
| Serves `frontend/dist` when it exists: `/assets/*` static mount + guarded SPA catch-all | `backend/main.py` | Single-service hosting (also the fallback on Vercel for paths without a static file). Registered **after** all API routes, so `/docs`, `/health`, `/api/v1/*` are never shadowed. Unknown `api/*`/`docs*` paths still return JSON **404**; client routes like `/app/scanner` work on refresh. Path-traversal guarded. |
| `GET /` content negotiation | `backend/api/routes/health.py` | Browsers (`Accept: text/html`) get the landing page; API clients/tests/curl (`*/*`) get the JSON API info. |
| Same-origin API base in production builds | `frontend/src/lib/api.js` | Dev keeps `http://127.0.0.1:8000`; production uses `window.location.origin`. `VITE_API_URL` still overrides. |
| Serverless-safe SQLite path | `backend/config.py` | `VERCEL=1` → DB goes to writable `/tmp/phishguard.db` (the code dir is read-only on serverless). `PHISHGUARD_DB_PATH` still overrides everything. |
| DB init at import time (idempotent) | `backend/main.py` | Covers platforms that don't run ASGI lifespan events; the lifespan hook still does it too. |
| Model download at build time | `scripts/fetch_models.py` | Pulls the two git-ignored `.joblib` files from GitHub Release `model-v1` — accepts **either** direct `.joblib` assets **or any `.zip` containing them** (auto-detected). Skips if present; fails the build with instructions if missing. |
| Render pipeline (alternative) | `scripts/render_build.sh`, `render.yaml`, `.gitattributes` | Same idea for Render; `*.sh` forced to LF. |

**Verified locally before push:** 37/37 pytest · 122/122 live E2E · 12/12 entrypoint
smoke checks through the exact Vercel `app.py` import path · full
`scripts/vercel_build.sh` dry-run (exit 0) · clean Vite build (50 modules) ·
12/12 render checks (6 pages × 2 themes) on dev **and** production topologies ·
browser/API-client root probes · traversal guard.

---

## Step 1 — Model artifacts on GitHub Release ✅ DONE

Already published and verified end-to-end:

- Release tag **`model-v1`** on `AbdullahDev-git/PhishGuard` (published, not draft)
- Asset: `models-v1.zip` (contains `email_model.joblib` + `sms_model.joblib`)
- Verified: `scripts/fetch_models.py` downloads, extracts, and both files `joblib.load`
  with `LinearSVC` + vectorizer intact.

> If you retrain later: new assets on a `model-v2` tag + update `RELEASE_TAG` in
> `scripts/fetch_models.py`.

## Step 2 — Deploy on Vercel (no credit card)

1. Sign up / sign in at <https://vercel.com> with the GitHub account that owns the repo
   (free Hobby plan — **no payment method required**).
2. Go to <https://vercel.com/new> → **Import** → select **`AbdullahDev-git/PhishGuard`**.
3. Vercel auto-detects the project (FastAPI preset from `requirements.txt` + `app.py`,
   framework "Other" for the Vite build). Keep the detected settings:
   - **Framework Preset:** FastAPI (auto)
   - **Build Command:** `bash scripts/vercel_build.sh` (from `vercel.json`)
   - **Output Directory:** `frontend/dist` (from `vercel.json`)
   - **Python:** `3.14` (from `.python-version`)
4. Click **Deploy**. First build takes ~3–5 minutes. Expected build log:

   ```text
   === [1/3] Python dependencies (Python 3.14.x) ===
   === [2/3] Frontend build (Vite -> frontend/dist) ===
     ✓ built in x xs
   === [3/3] Model artifacts (from GitHub Release model-v1) ===
     saved backend/models/email_model.joblib (1,405,314 bytes)
     saved backend/models/sms_model.joblib (462,055 bytes)
   Build complete.
   ```

5. Deploy succeeds → live URL like **`https://phishguard.vercel.app`** (or
   `<project>-<team>.vercel.app`).

## Step 3 — Verify the live deployment

| Check | Expected |
|---|---|
| `/` in a browser | PhishGuard landing page (static `index.html`) |
| `/app/scanner` (direct open + refresh) | Scanner screen loads (SPA deep link) |
| `/health` | JSON, `"status": "ok"`, both models `"available": true` |
| `/docs` | Swagger UI |
| Analyze a demo sample | Verdict + indicators render; row appears in Detection History |
| Theme toggle + both themes | Works (localStorage only) |

> Note: on Vercel, `curl <url>/` returns **HTML** (the static file wins), unlike a
> pure-API root. Use `/health` for machine checks.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Build fails at `[3/3]` with *"could not fetch the model artifacts"* | Release `model-v1` missing/draft/wrong tag, or assets removed. Re-check <https://github.com/AbdullahDev-git/PhishGuard/releases> — needs the published release with `models-v1.zip` attached. Redeploy from Vercel → **Redeploy**. |
| Build fails at `[1/3]` (pip) | Root `requirements.txt` out of sync with `backend/requirements.txt` — keep both identical. |
| Build fails at `[2/3]` (npm) | `frontend/package-lock.json` out of sync → run `npm install` locally, commit the lock, redeploy. |
| Deploy ok but `/health` 404 / API dead | FastAPI preset not detected: root `requirements.txt` must contain `fastapi` and root `app.py` must export `app`. Check **Settings → General → Framework Preset**. |
| `SQLITE_READONLY` / DB errors | `config.py` should auto-route to `/tmp` when `VERCEL=1`. Confirm the env var `VERCEL=1` exists (Vercel sets it) and that `PHISHGUARD_DB_PATH` is **not** set to a read-only path. |
| Site loads but scanning says *"Backend unreachable"* | Models missing in the bundle → `/health` shows `"available": false`. Fix release assets, redeploy. |
| Function timeout on first request | Cold start + model load should be < 10 s (limit is 60 s via `maxDuration`). If it persists, check **Logs** for import errors. |
| History empty after redeploy / new instance | Expected — `/tmp` is per-instance and ephemeral (accepted). |
| Bundle size error (>500 MB) | `vercel.json` already excludes `node_modules`, `venv`, tests, data. Verify no large files were committed. |

## Environment variables (all optional)

| Variable | Default | Notes |
|---|---|---|
| `VERCEL` | set automatically by Vercel (`1`) | Triggers the `/tmp` DB path in `config.py` |
| `PHISHGUARD_DB_PATH` | `backend/phishguard.db` locally, `/tmp/phishguard.db` on Vercel | Override only if needed |
| `PHISHGUARD_CORS_ORIGINS` | localhost dev origins | Not needed on Vercel (same origin) |
| `PHISHGUARD_STORE_MESSAGE_CONTENT` | `false` | Keep `false` — privacy |
| `VITE_API_URL` | unset | Only for split hosting; same-origin by default |
| `PYTHON_VERSION` | `3.14.6` (Render only, in `render.yaml`) | Vercel uses `.python-version` instead |

## Local development (unchanged)

```powershell
# terminal 1
cd backend; python -m uvicorn main:app --reload     # API on :8000
# terminal 2
cd frontend; npm run dev                            # UI on :5173
```

The presence of `frontend/dist` does not affect the dev workflow: Vite serves its own
bundle on 5173, and the API keeps returning JSON to API clients on 8000.

Dry-run the exact Vercel build locally (git bash):

```powershell
& "C:\Program Files\Git\bin\bash.exe" scripts/vercel_build.sh
```

---

## Appendix — Alternative: Render (free, no card)

`render.yaml` and `scripts/render_build.sh` remain in the repo:

1. <https://render.com> → **New + → Blueprint** → import `AbdullahDev-git/PhishGuard`
   (reads `render.yaml`: free plan, health check `/health`, `PYTHON_VERSION=3.14.6`).
2. **Apply / Deploy** → URL `https://phishguard-xxxx.onrender.com`.
3. Render-specific notes:
   - Free services **sleep after 15 min idle** → first request takes ~30–60 s.
   - `curl <url>/` returns **JSON** there (content negotiation), browsers get HTML.
   - If the plan selector asks for payment, choose the **Free ($0)** compute plan —
     card is not required for free instances.
   - Same troubleshooting table applies for build stages `[1/3]…[3/3]`.
