import csv 
from pathlib import Path

data_path = Path("data/raw")

#Import Email Dataset 
email_file = next(data_path.glob("*.csv"))

print("EMAIL DATASET")
print("-" * 40)


with open(email_file, "r", encoding="utf-8-sig", newline="") as file:
    reader = csv.DictReader(file)

    print("Columns:", reader.fieldnames)
    for i, row in enumerate(reader):
        if i == 2:
            break
        print(row)

#Inspect SMS Dataset      
sms_files = list(data_path.glob("*.txt"))

if sms_files:
    print("\nSMS DATASET")
    print("-" * 40)

    with open(sms_files[0], "r", encoding="utf-8") as file:
        for i, line in enumerate(file):
            if i == 3:
                break
            print(line.strip())

