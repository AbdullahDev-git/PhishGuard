"""Fetch the trained model artifacts needed at runtime.

The *.joblib files are git-ignored (binaries, ~1.9 MB total), so cloud builds
download them from the GitHub Release tagged ``models-v1`` instead of cloning
them. Files that already exist are skipped, so this is a no-op on dev machines.

Accepted release-asset layouts (auto-detected):
  A. direct assets:   email_model.joblib + sms_model.joblib
  B. a zip asset:     any *.zip containing those two files (nested folders OK)

Usage (from the repository root):
    python scripts/fetch_models.py

Exit code 0 = all artifacts present, 1 = download failed (build should fail
with the instructions printed below).
"""

from __future__ import annotations

import io
import json
import sys
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
REPO = "AbdullahDev-git/PhishGuard"
RELEASE_TAG = "models-v1"
API_URL = f"https://api.github.com/repos/{REPO}/releases/tags/{RELEASE_TAG}"

# final path on disk -> required file name inside the release
TARGETS: dict[Path, str] = {
    REPO_ROOT / "backend" / "models" / "email_model.joblib": "email_model.joblib",
    REPO_ROOT / "backend" / "models" / "sms_model.joblib": "sms_model.joblib",
}

# Sanity floor: the real artifacts are ~1.4 MB and ~451 KB. Anything smaller
# means we fetched an HTML error page or a truncated archive, not a model.
MIN_BYTES = 100_000

_HEADERS = {"User-Agent": "phishguard-build"}


def _get(url: str, timeout: int = 120) -> bytes:
    """Download a URL (GitHub API + release assets both work unauthenticated)."""
    request = urllib.request.Request(url, headers=_HEADERS)
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.read()


def _save(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    print(f"  saved backend/models/{path.name} ({len(data):,} bytes)", flush=True)


def extract_from_zip(zip_bytes: bytes, pending: list[Path]) -> list[Path]:
    """Pull every still-missing target out of a zip archive.

    Matches members by file name anywhere in the archive (any folder depth),
    preferring the shallowest match. Returns the paths that were saved.
    """
    saved: list[Path] = []
    with zipfile.ZipFile(io.BytesIO(zip_bytes)) as archive:
        names = [
            name
            for name in archive.namelist()
            if not name.endswith("/")  # skip directory entries
        ]
        for path in pending:
            wanted = path.name
            matches = [n for n in names if n.rsplit("/", 1)[-1] == wanted]
            if not matches:
                continue
            member = min(matches, key=lambda n: n.count("/"))
            data = archive.read(member)
            if len(data) < MIN_BYTES:
                print(
                    f"  WARNING: {wanted} in zip is only {len(data)} bytes - "
                    "ignoring (truncated?)",
                    flush=True,
                )
                continue
            _save(path, data)
            saved.append(path)
    return saved


def _print_how_to_fix() -> None:
    print(
        "\nFix: publish the GitHub Release with ONE of these asset layouts:\n"
        "  A. attach both files directly (names must match exactly):\n"
        "       email_model.joblib\n"
        "       sms_model.joblib\n"
        "  B. OR attach a single .zip containing those two files\n"
        "       (any zip name, files may be in a subfolder)\n"
        f"  Release tag must be: {RELEASE_TAG}  (published, not draft)\n"
        "  Then re-run the deploy (Render -> Manual Deploy -> "
        "Clear build cache & deploy).\n",
        file=sys.stderr,
    )


def main() -> int:
    missing = [path for path in TARGETS if not path.is_file()]
    if not missing:
        print("Model artifacts already present - nothing to download.")
        return 0

    # 1. Look up the release (404 = tag missing or release still a draft)
    try:
        release = json.loads(_get(API_URL))
    except urllib.error.HTTPError as exc:
        if exc.code == 404:
            print(
                f"ERROR: release '{RELEASE_TAG}' not found (or it is still a "
                "draft). GitHub releases:",
                file=sys.stderr,
            )
        else:
            print(f"ERROR: GitHub API request failed: {exc}", file=sys.stderr)
        _print_how_to_fix()
        return 1
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        print(f"ERROR: cannot reach GitHub: {exc}", file=sys.stderr)
        _print_how_to_fix()
        return 1

    assets: dict[str, str] = {
        asset["name"]: asset["browser_download_url"]
        for asset in release.get("assets", [])
    }
    print(f"Release '{RELEASE_TAG}' found; assets: {sorted(assets)}", flush=True)

    pending = list(missing)

    # 2. Layout A: direct .joblib assets
    for path in list(pending):
        name = TARGETS[path]
        if name not in assets:
            continue
        try:
            data = _get(assets[name])
        except (urllib.error.URLError, TimeoutError, OSError) as exc:
            print(f"  WARNING: downloading {name} failed: {exc}", flush=True)
            continue
        if len(data) < MIN_BYTES:
            print(f"  WARNING: {name} is only {len(data)} bytes - ignoring", flush=True)
            continue
        _save(path, data)
        pending.remove(path)

    # 3. Layout B: any .zip asset(s) containing the missing files
    if pending:
        zips = [(n, u) for n, u in assets.items() if n.lower().endswith(".zip")]
        for zip_name, zip_url in zips:
            if not pending:
                break
            print(f"Trying zip asset: {zip_name}", flush=True)
            try:
                blob = _get(zip_url)
                pending_before = list(pending)
                for saved_path in extract_from_zip(blob, pending):
                    pending.remove(saved_path)
                if pending == pending_before:
                    print(f"  {zip_name} does not contain: "
                          f"{[p.name for p in pending]}", flush=True)
            except (zipfile.BadZipFile, urllib.error.URLError,
                    TimeoutError, OSError) as exc:
                print(f"  WARNING: cannot use {zip_name}: {exc}", flush=True)

    # 4. Anything still missing fails the build
    if pending:
        print("\nERROR: could not fetch the model artifacts:", file=sys.stderr)
        for path in pending:
            print(f"  - {path.name}: not found in release assets", file=sys.stderr)
        _print_how_to_fix()
        return 1

    print("All model artifacts ready.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
