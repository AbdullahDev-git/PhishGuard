
from datasets import load_dataset

ds = load_dataset("AbDOLlAh01/phishing-email-dataset")

print(ds)

for split in ds:
    print("\nSplit:", split)
    print("Columns:", ds[split].column_names)
    print("First record:", ds[split][0])
