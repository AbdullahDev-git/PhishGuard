
import csv
import sys
from pathlib import Path
from collections import defaultdict

csv.field_size_limit(sys.maxsize)

RAW = Path("data/raw")
PROCESSED = Path("data/processed")

PROCESSED.mkdir(parents=True, exist_ok=True)


# EMAIL CLEANING
email_file = next(RAW.glob("*.csv"))

email_records = defaultdict(set)

with open(email_file, "r", encoding="utf-8-sig", newline="") as file:
    reader = csv.DictReader(file)

    for row in reader:
        text = row["Email Text"].strip()
        label = row["Email Type"].strip()

        if not text or text.lower() == "empty":
            continue

        email_records[text].add(label)


clean_emails = []

for text, labels in email_records.items():
    if len(labels) != 1:
        continue

    label = next(iter(labels))

    if label not in ["Safe Email", "Phishing Email"]:
        continue

    clean_emails.append({
        "text": text,
        "label": label
    })


with open(PROCESSED / "clean_email.csv", "w",
          encoding="utf-8", newline="") as file:

    writer = csv.DictWriter(
        file,
        fieldnames=["text", "label"]
    )

    writer.writeheader()
    writer.writerows(clean_emails)


# SMS CLEANING
sms_file = next(RAW.glob("*.txt"))

sms_records = defaultdict(set)

with open(sms_file, "r", encoding="utf-8") as file:
    reader = csv.reader(file, delimiter="\t")

    for row in reader:
        if len(row) < 2:
            continue

        label = row[0].strip()
        text = "\t".join(row[1:]).strip()

        if not text or label not in ["ham", "spam"]:
            continue

        sms_records[text].add(label)


clean_sms = []

for text, labels in sms_records.items():
    if len(labels) != 1:
        continue

    clean_sms.append({
        "text": text,
        "label": next(iter(labels))
    })


with open(PROCESSED / "clean_sms.csv", "w",
          encoding="utf-8", newline="") as file:

    writer = csv.DictWriter(
        file,
        fieldnames=["text", "label"]
    )

    writer.writeheader()
    writer.writerows(clean_sms)


# FINAL REPORT
print("===== CLEANING REPORT =====")

print("Email records before:", 18650)
print("Email records after:", len(clean_emails))
print("Email records removed:", 18650 - len(clean_emails))

print("\nSMS records before:", 5572)
print("SMS records after:", len(clean_sms))
print("SMS records removed:", 5572 - len(clean_sms))

print("\nClean datasets saved successfully!")
