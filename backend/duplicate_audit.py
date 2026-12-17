
import csv
import sys
from pathlib import Path
from collections import defaultdict

csv.field_size_limit(sys.maxsize)

data_path = Path("data/raw")

def audit(records, name):
    total = sum(len(labels) for labels in records.values())
    unique = len(records)

    duplicate_groups = sum(
        1 for labels in records.values()
        if len(labels) > 1
    )

    duplicate_excess = total - unique

    conflicts = {
        message: labels
        for message, labels in records.items()
        if len(set(labels)) > 1
    }

    print(f"\n===== {name} AUDIT =====")
    print("Total non-empty records:", total)
    print("Unique messages:", unique)
    print("Duplicate groups:", duplicate_groups)
    print("Duplicate excess records:", duplicate_excess)
    print("Conflicting label groups:", len(conflicts))

    for message, labels in conflicts.items():
        print("\nConflicting message details:")
        print("Exact text:", repr(message))
        print("Message length:", len(message))
        print("Labels:", labels)


# EMAIL
email_file = next(data_path.glob("*.csv"))
email_records = defaultdict(list)

with open(email_file, "r", encoding="utf-8-sig", newline="") as file:
    reader = csv.DictReader(file)

    for row in reader:
        message = row["Email Text"].strip()
        label = row["Email Type"].strip()

        if message:
            email_records[message].append(label)

audit(email_records, "EMAIL")


# SMS
sms_file = next(data_path.glob("*.txt"))
sms_records = defaultdict(list)

with open(sms_file, "r", encoding="utf-8") as file:
    reader = csv.reader(file, delimiter="\t")

    for row in reader:
        if len(row) < 2:
            continue

        label = row[0].strip()
        message = "\t".join(row[1:]).strip()

        if message:
            sms_records[message].append(label)

audit(sms_records, "SMS")
