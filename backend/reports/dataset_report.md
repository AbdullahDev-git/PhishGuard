# PhishGuard Dataset Report

Generated: 2026-12-17T05:26:40.262946+00:00

## Raw datasets

### Email — `data\raw\phishing_email_dataset.csv`
- Columns: ['Unnamed: 0', 'Email Text', 'Email Type']
- Total records: **18650**
- Empty/placeholder: 552
- Records with invalid label: 0
- Conflicting-label groups: 0

| Label | Count | Share |
|---|---|---|
| Safe Email | 11322 | 60.7% |
| Phishing Email | 7328 | 39.3% |

### SMS — `data\raw\SMSSpamCollection.txt`
- Total records: **5572** (malformed rows skipped: 0)
- Empty records: 0
- Conflicting-label groups: 0

| Label | Count | Share |
|---|---|---|
| ham | 4825 | 86.6% |
| spam | 747 | 13.4% |

## Cleaning

- Email removed: 1129 records
- SMS removed: 414 records

Rules (email): drop empty / placeholder ('empty') messages; drop messages with labels outside {Safe Email, Phishing Email}; drop messages with conflicting labels; deduplicate exact text (first occurrence order preserved)

Rules (sms): drop malformed rows (fewer than 2 tab-separated columns); drop empty messages and labels outside {ham, spam}; drop messages with conflicting labels; deduplicate exact text

## Cleaned datasets

### `clean_email.csv`
- Total records: **17521** | empty: 0 | duplicates: 0 | conflicts: 0 | invalid labels: none

| Label | Count | Share |
|---|---|---|
| Safe Email | 10978 | 62.7% |
| Phishing Email | 6543 | 37.3% |

### `clean_sms.csv`
- Total records: **5158** | empty: 0 | duplicates: 0 | conflicts: 0 | invalid labels: none

| Label | Count | Share |
|---|---|---|
| ham | 4516 | 87.6% |
| spam | 642 | 12.4% |

## Verification

- Email cleaned file valid: **True**
- SMS cleaned file valid: **True**
- Email counts consistent: True
- SMS counts consistent: True

## Notes

- Raw files are opened read-only and never modified.
- SMS 'spam' class is general spam, not guaranteed phishing.
