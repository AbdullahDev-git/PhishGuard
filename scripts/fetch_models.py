"""Fetch the trained model artifacts needed at runtime.

The *.joblib files are git-ignored (binaries, ~1.9 MB total), so cloud builds
download them from the GitHub Release tagged ``models-v1`` instead of cloning
them. Files that already exist are skipped, so this is a no-op on dev machines.

Usage (from the repository root):
    python scripts/fetch_models.py

Exit code 0 = all artifacts present, 1 = download failed (build should fail
with the instructions printed below).
"""

from __future__ import annotations

import sys
import urllib.error
import urllib.request
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
RELEASE_TAG = "models-v1"
RELEASE_BASE = (
    f"https://github.com/AbdullahDev-git/PhishGuard/releases/download/{RELEASE_TAG}"
)

FILES: dict[Path, str] = {
    REPO_ROOT / "backend" / "models" / "email_model.joblib": (
        f"{RELEASE_BASE}/email_model.joblib"
    ),
    REPO_ROOT / "backend" / "models" / "sms_model.joblib": (
        f"{RELEASE_BASE}/sms_model.joblib"
    ),
}

# Sanity floor: the real artifacts are ~1.4 MB and ~451 KB. Anything smaller
# means we fetched an HTML error page, not a model.
MIN_BYTES = 100_000


def main() -> int:
    missing = [path for path in FILES if not path.is_file()]
    if not missing:
        print("Model artifacts already present - nothing to download.")
        return 0

    failures: list[tuple[Path, object]] = []
    for path in missing:
        url = FILES[path]
        print(f"Downloading {path.name} ...", flush=True)
        try:
            with urllib.request.urlopen(url, timeout=120) as response:
                data = response.read()
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            failures.append((path, exc))
            continue
        if len(data) < MIN_BYTES:
            failures.append(
                (path, RuntimeError(f"only {len(data)} bytes - release asset missing?"))
            )
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        print(f"  saved backend/models/{path.name} ({len(data):,} bytes)", flush=True)

    if failures:
        print("\nERROR: could not fetch the model artifacts:", file=sys.stderr)
        for path, exc in failures:
            print(f"  - {path.name}: {exc}", file=sys.stderr)
        print(
            "\nFix: create the GitHub Release manually (no gh CLI needed):\n"
            "  1. Open the repository on GitHub -> Releases -> Draft a new release\n"
            f"  2. Tag: {RELEASE_TAG}  (target: master, then Publish release)\n"
            "  3. Attach BOTH files as release assets:\n"
            "       backend/models/email_model.joblib\n"
            "       backend/models/sms_model.joblib\n"
            "  4. Re-run the deploy (Render -> Manual Deploy).\n",
            file=sys.stderr,
        )
        return 1

    print("All model artifacts ready.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
