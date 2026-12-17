/* Local-only helpers: message previews for the history log + demo samples.

 PRIVACY: full message text is kept in THIS BROWSER (localStorage) only,
   so the Detection History table can show a preview. The backend stores
   metadata only (PHISHGUARD_STORE_MESSAGE_CONTENT=false).
*/

const PREVIEW_KEY = 'phishguard.previews.v1'
const MAX_PREVIEWS = 200

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(PREVIEW_KEY) || '{}')
  } catch {
    return {}
  }
}

export function savePreview(id, text) {
  try {
    const all = readAll()
    all[id] = { text: text.slice(0, 300), at: Date.now() }
    const keys = Object.keys(all)
    if (keys.length > MAX_PREVIEWS) {
      keys
        .sort((a, b) => all[a].at - all[b].at)
        .slice(0, keys.length - MAX_PREVIEWS)
        .forEach((k) => delete all[k])
    }
    localStorage.setItem(PREVIEW_KEY, JSON.stringify(all))
  } catch {
    /* storage unavailable — previews simply won't show */
  }
}

export function getPreview(id) {
  const entry = readAll()[id]
  return entry ? entry.text : null
}

/* ---------- Demonstration samples (clearly labelled in the UI) ---------- */

export const SAMPLES = {
  email: [
    {
      label: 'Phishing sample',
      sender: 'security@bank-verify-secure.com',
      subject: 'URGENT: Your account will be suspended in 24 hours',
      text:
        'URGENT: Your bank account will be suspended within 24 hours. ' +
        'Verify your password immediately at http://192.168.1.10/login to avoid legal action. ' +
        'Failure to comply will result in permanent account closure.',
    },
    {
      label: 'Legitimate sample',
      sender: 'sarah@company.com',
      subject: 'Quarterly report — review before Friday',
      text:
        'Hi team,\n\nThe quarterly report is attached. Please review the numbers ' +
        'before our meeting on Friday at 3pm.\n\nThanks,\nSarah',
    },
  ],
  sms: [
    {
      label: 'Spam sample',
      text:
        'Congratulations! You have won a $1000 gift card. ' +
        'Claim your prize now at bit.ly/free-prize. Final notice — respond within 24 hours!',
    },
    {
      label: 'Normal sample',
      text: 'Hey, running 10 minutes late. Order me a coffee please.',
    },
  ],
}
