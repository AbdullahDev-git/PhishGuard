import csv 
import sys
from pathlib import Path 
from collections import Counter 

csv.field_size_limit(sys.maxsize)
data_path = Path("data/raw")

#EMAIL ANALYSIS
email_file = next(data_path.glob("*.csv"))

email_labels = Counter()
email_empty = 0
email_duplicates = set()
email_total = 0 

with open(email_file, "r", encoding="utf-8-sig", newline="") as file:
    reader = csv.DictReader(file)

    for row in reader:
        email_total +=1 

        text = row["Email Text"].strip()
        label = row["Email Type"].strip()

        email_labels[label] += 1

        if not text:
            email_empty += 1 
        email_duplicates.add(text)

print("===== EMAIL DATASET =====")
print("Total records:", email_total)
print("Label distribution:", email_labels)
print("Empty emails:", email_empty)
print("Duplicate emails:", email_total - len(email_duplicates))


#SMS ANALYSIS
sms_file = next(data_path.glob("*.txt"))

sms_labels = Counter()
sms_messages = set()
sms_empty = 0
sms_total = 0

with open(sms_file, "r", encoding="utf-8") as file:
    reader = csv.reader(file, delimiter="\t")

    for row in reader:
        if len(row) < 2:
            continue

        sms_total += 1

        label = row[0].strip()
        message = row[1].strip()

        sms_labels[label] += 1 
        sms_messages.add(message)

        if not message:
            sms_empty += 1 
print("\n ==== SMS DATASET ===")  
print("Total records:", sms_total) 
print("Label distribiution:", sms_labels)
print("Empty messages:", sms_empty) 
print("Duplicate messages:", sms_total - len(sms_messages)) 

