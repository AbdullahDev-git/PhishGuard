"""
Phase 2: Dataset cleaning, validation, and reporting.

- Reads raw datasets (NEVER writes to raw).
- Re-derives the cleaned datasets deterministically into data/processed/.
- Validates both raw and cleaned files: counts, label distributions,
  empty/invalid records, duplicates, conflicting labels.
- Writes reports/dataset_report.json and reports/dataset_report.md.

All statistics are computed from the actual files (nothing hardcoded).

Usage (from backend/):
    python ml/clean_data.py
"""

import csv
import json
import sys
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

# Allow running as a script from any working directory
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import config

csv.field_size_limit(sys.maxsize)

VALID_EMAIL_LABELS = {"Safe Email", "Phishing Email"}
VALID_SMS_LABELS = {"ham", "spam"}
PLACEHOLDER_TEXTS = {"empty"}


# ---------------------------------------------------------------------------
# Raw inspection
# ---------------------------------------------------------------------------

def inspect_email_raw(path: Path) -> dict:
    labels = Counter()
    invalid_label_records = 0
    empty_records = 0
    total = 0
    records: dict[str, set] = defaultdict(set)

    with open(path, encoding="utf-8-sig", newline="") as fh:
        reader = csv.DictReader(fh)
        columns = reader.fieldnames
        for row in reader:
            total += 1
            text = (row.get("Email Text") or "").strip()
            label = (row.get("Email Type") or "").strip()
            labels[label] += 1

            if not text or text.lower() in PLACEHOLDER_TEXTS:
                empty_records += 1
                continue
            if label not in VALID_EMAIL_LABELS:
                invalid_label_records += 1
                continue
            records[text].add(label)

    conflicts = {t: sorted(l) for t, l in records.items() if len(l) > 1}
    return {
        "file": str(path.relative_to(config.BASE_DIR)),
        "columns": columns,
        "total_records": total,
        "label_distribution": dict(labels.most_common()),
        "empty_or_placeholder_records": empty_records,
        "records_with_invalid_label": invalid_label_records,
        "unique_texts": len(records),
        "duplicate_records": total - empty_records - invalid_label_records - len(records)
        if total >= empty_records + invalid_label_records + len(records)
        else None,
        "conflicting_label_groups": len(conflicts),
    }


def inspect_sms_raw(path: Path) -> dict:
    labels = Counter()
    empty_records = 0
    malformed_rows = 0
    total = 0
    records: dict[str, set] = defaultdict(set)

    with open(path, encoding="utf-8", newline="") as fh:
        reader = csv.reader(fh, delimiter="\t")
        columns = ["label", "message"]
        for row in reader:
            if len(row) < 2:
                malformed_rows += 1
                continue
            total += 1
            label = row[0].strip()
            text = "\t".join(row[1:]).strip()
            labels[label] += 1
            if not text:
                empty_records += 1
                continue
            if label not in VALID_SMS_LABELS:
                continue
            records[text].add(label)

    conflicts = {t: sorted(l) for t, l in records.items() if len(l) > 1}
    return {
        "file": str(path.relative_to(config.BASE_DIR)),
        "columns": columns,
        "total_records": total,
        "malformed_rows_skipped": malformed_rows,
        "label_distribution": dict(labels.most_common()),
        "empty_records": empty_records,
        "unique_texts": len(records),
        "conflicting_label_groups": len(conflicts),
    }


# ---------------------------------------------------------------------------
# Cleaning (deterministic, same algorithm as the original clean_datasets.py)
# ---------------------------------------------------------------------------

def clean_email(path: Path) -> list[dict]:
    records: dict[str, set] = defaultdict(set)
    with open(path, encoding="utf-8-sig", newline="") as fh:
        reader = csv.DictReader(fh)
        for row in reader:
            text = (row.get("Email Text") or "").strip()
            label = (row.get("Email Type") or "").strip()
            if not text or text.lower() in PLACEHOLDER_TEXTS:
                continue
            records[text].add(label)

    cleaned = []
    for text, label_set in records.items():
        if len(label_set) != 1:
            continue  # conflicting label -> dropped
        label = next(iter(label_set))
        if label not in VALID_EMAIL_LABELS:
            continue
        cleaned.append({"text": text, "label": label})
    return cleaned


def clean_sms(path: Path) -> list[dict]:
    records: dict[str, set] = defaultdict(set)
    with open(path, encoding="utf-8", newline="") as fh:
        reader = csv.reader(fh, delimiter="\t")
        for row in reader:
            if len(row) < 2:
                continue
            label = row[0].strip()
            text = "\t".join(row[1:]).strip()
            if not text or label not in VALID_SMS_LABELS:
                continue
            records[text].add(label)

    cleaned = []
    for text, label_set in records.items():
        if len(label_set) != 1:
            continue
        cleaned.append({"text": text, "label": next(iter(label_set))})
    return cleaned


def write_clean_csv(path: Path, rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=["text", "label"])
        writer.writeheader()
        writer.writerows(rows)


# ---------------------------------------------------------------------------
# Cleaned-file validation (read-only)
# ---------------------------------------------------------------------------

def validate_clean_csv(path: Path, valid_labels: set[str]) -> dict:
    labels = Counter()
    empty = 0
    total = 0
    texts: dict[str, set] = defaultdict(set)

    with open(path, encoding="utf-8", newline="") as fh:
        reader = csv.DictReader(fh)
        columns = reader.fieldnames
        for row in reader:
            total += 1
            text = (row.get("text") or "").strip()
            label = (row.get("label") or "").strip()
            labels[label] += 1
            if not text:
                empty += 1
                continue
            texts[text].add(label)

    conflicts = sum(1 for l in texts.values() if len(l) > 1)
    invalid = {k: v for k, v in labels.items() if k not in valid_labels}

    return {
        "file": str(path.relative_to(config.BASE_DIR)),
        "columns": columns,
        "total_records": total,
        "label_distribution": dict(labels.most_common()),
        "class_ratio": {k: round(v / total, 4) for k, v in labels.items()} if total else {},
        "empty_records": empty,
        "unique_texts": len(texts),
        "duplicate_records": total - empty - len(texts),
        "conflicting_label_groups": conflicts,
        "invalid_labels": invalid,
        "valid": empty == 0 and conflicts == 0 and not invalid and total > 0,
    }


# ---------------------------------------------------------------------------
# Report generation
# ---------------------------------------------------------------------------

def build_report() -> dict:
    email_raw = inspect_email_raw(config.RAW_EMAIL_CSV)
    sms_raw = inspect_sms_raw(config.RAW_SMS_TXT)

    email_clean_rows = clean_email(config.RAW_EMAIL_CSV)
    sms_clean_rows = clean_sms(config.RAW_SMS_TXT)

    write_clean_csv(config.CLEAN_EMAIL_CSV, email_clean_rows)
    write_clean_csv(config.CLEAN_SMS_CSV, sms_clean_rows)

    email_clean = validate_clean_csv(config.CLEAN_EMAIL_CSV, VALID_EMAIL_LABELS)
    sms_clean = validate_clean_csv(config.CLEAN_SMS_CSV, VALID_SMS_LABELS)

    return {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "raw": {"email": email_raw, "sms": sms_raw},
        "cleaning": {
            "email": {
                "removed_records": email_raw["total_records"] - email_clean["total_records"],
                "rules": [
                    "drop empty / placeholder ('empty') messages",
                    "drop messages with labels outside {Safe Email, Phishing Email}",
                    "drop messages with conflicting labels",
                    "deduplicate exact text (first occurrence order preserved)",
                ],
            },
            "sms": {
                "removed_records": sms_raw["total_records"] - sms_clean["total_records"],
                "rules": [
                    "drop malformed rows (fewer than 2 tab-separated columns)",
                    "drop empty messages and labels outside {ham, spam}",
                    "drop messages with conflicting labels",
                    "deduplicate exact text",
                ],
            },
        },
        "cleaned": {"email": email_clean, "sms": sms_clean},
        "verification": {
            "email_clean_valid": email_clean["valid"],
            "sms_clean_valid": sms_clean["valid"],
            "email_counts_consistent": email_raw["total_records"]
            - email_clean["total_records"]
            >= 0
            and email_clean["total_records"] == sum(
                email_clean["label_distribution"].values()
            ),
            "sms_counts_consistent": sms_clean["total_records"]
            == sum(sms_clean["label_distribution"].values()),
        },
        "notes": [
            "Raw files are opened read-only and never modified.",
            "SMS 'spam' class is general spam, not guaranteed phishing.",
        ],
    }


def render_markdown(report: dict) -> str:
    e_raw, s_raw = report["raw"]["email"], report["raw"]["sms"]
    e_cl, s_cl = report["cleaned"]["email"], report["cleaned"]["sms"]

    def label_table(dist: dict) -> str:
        total = sum(dist.values())
        lines = ["| Label | Count | Share |", "|---|---|---|"]
        for k, v in dist.items():
            lines.append(f"| {k} | {v} | {v / total:.1%} |")
        return "\n".join(lines)

    return f"""# PhishGuard Dataset Report

Generated: {report['generated_at']}

## Raw datasets

### Email — `{e_raw['file']}`
- Columns: {e_raw['columns']}
- Total records: **{e_raw['total_records']}**
- Empty/placeholder: {e_raw['empty_or_placeholder_records']}
- Records with invalid label: {e_raw['records_with_invalid_label']}
- Conflicting-label groups: {e_raw['conflicting_label_groups']}

{label_table(e_raw['label_distribution'])}

### SMS — `{s_raw['file']}`
- Total records: **{s_raw['total_records']}** (malformed rows skipped: {s_raw['malformed_rows_skipped']})
- Empty records: {s_raw['empty_records']}
- Conflicting-label groups: {s_raw['conflicting_label_groups']}

{label_table(s_raw['label_distribution'])}

## Cleaning

- Email removed: {report['cleaning']['email']['removed_records']} records
- SMS removed: {report['cleaning']['sms']['removed_records']} records

Rules (email): { '; '.join(report['cleaning']['email']['rules']) }

Rules (sms): { '; '.join(report['cleaning']['sms']['rules']) }

## Cleaned datasets

### `clean_email.csv`
- Total records: **{e_cl['total_records']}** | empty: {e_cl['empty_records']} | duplicates: {e_cl['duplicate_records']} | conflicts: {e_cl['conflicting_label_groups']} | invalid labels: {e_cl['invalid_labels'] or 'none'}

{label_table(e_cl['label_distribution'])}

### `clean_sms.csv`
- Total records: **{s_cl['total_records']}** | empty: {s_cl['empty_records']} | duplicates: {s_cl['duplicate_records']} | conflicts: {s_cl['conflicting_label_groups']} | invalid labels: {s_cl['invalid_labels'] or 'none'}

{label_table(s_cl['label_distribution'])}

## Verification

- Email cleaned file valid: **{report['verification']['email_clean_valid']}**
- SMS cleaned file valid: **{report['verification']['sms_clean_valid']}**
- Email counts consistent: {report['verification']['email_counts_consistent']}
- SMS counts consistent: {report['verification']['sms_counts_consistent']}

## Notes

{chr(10).join('- ' + n for n in report['notes'])}
"""


def main() -> int:
    report = build_report()

    config.REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    json_path = config.REPORTS_DIR / "dataset_report.json"
    md_path = config.REPORTS_DIR / "dataset_report.md"

    json_path.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding="utf-8")
    md_path.write_text(render_markdown(report), encoding="utf-8")

    ok = report["verification"]["email_clean_valid"] and report["verification"]["sms_clean_valid"]

    print("===== PHASE 2 DATASET VALIDATION =====")
    print(f"Raw email records:    {report['raw']['email']['total_records']}")
    print(f"Clean email records:  {report['cleaned']['email']['total_records']} "
          f"{report['cleaned']['email']['label_distribution']}")
    print(f"Raw SMS records:      {report['raw']['sms']['total_records']}")
    print(f"Clean SMS records:    {report['cleaned']['sms']['total_records']} "
          f"{report['cleaned']['sms']['label_distribution']}")
    print(f"Verification passed: {ok}")
    print(f"Report written: {json_path}")
    print(f"Report written: {md_path}")

    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
