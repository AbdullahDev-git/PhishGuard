from datasets import load_dataset
import os

# Load the cached dataset
ds = load_dataset('AbDOLlAh01/phishing-email-dataset')

# Save to backend/data/raw
output_dir = 'backend/data/raw'
os.makedirs(output_dir, exist_ok=True)

# Save as CSV
ds['train'].to_csv(os.path.join(output_dir, 'phishing_email_dataset.csv'), index=False)
print(f'Saved train split to {output_dir}/phishing_email_dataset.csv')
print(f'Rows: {len(ds["train"])}')
print(f'Columns: {ds["train"].column_names}')