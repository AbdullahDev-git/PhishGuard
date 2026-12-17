import { SCAN_HISTORY } from '../data/mockScans'

const RULES = [
  { test: /urgent|immediately|within\s+\d+\s+(hour|day|minute)|expire|suspend|permanent|act now|limited time/i, title: 'Urgency & pressure language', severity: 'critical', icon: 'timer', points: 18 },
  { test: /verify|confirm|password|credential|login|account|sign in|banking details/i, title: 'Credential / verification request', severity: 'critical', icon: 'key', points: 16 },
  { test: /https?:\/\/[^\s)]+/i, title: 'External link present', severity: 'warning', icon: 'link', points: 8 },
  { test: /http:\/\//i, title: 'Insecure HTTP link', severity: 'warning', icon: 'lock_open', points: 10 },
  { test: /(micros0ft|paypa1|g00gle|appleid|support-.*\.(co|info|xyz|top|click))|[a-z0-9._%+-]+@[a-z0-9.-]+\.(co|info|xyz|top|ru)\b/i, title: 'Lookalike / suspicious domain', severity: 'critical', icon: 'link_off', points: 20 },
  { test: /dear (customer|employee|user|valued|client)|dear sir|dear madam/i, title: 'Generic greeting', severity: 'warning', icon: 'person_off', points: 6 },
  { test: /click here|tap here|update details|open the link|restore access/i, title: 'Action-forcing call to action', severity: 'warning', icon: 'ads_click', points: 8 },
  { test: /\b(ssn|social security|card number|otp|one[- ]time code)\b/i, title: 'Sensitive information request', severity: 'critical', icon: 'id_card', points: 14 },
  { test: /won|winner|prize|free money|gift card|lottery/i, title: 'Too-good-to-be-true lure', severity: 'warning', icon: 'redeem', points: 10 },
]

function pickHighlights(message) {
  const patterns = [
    { re: /within\s+\d+\s+hours?|immediately|permanent(?:ly)?\s+suspended|expires?\s+in\s+\d+\s+hours?|act now/gi, kind: 'bad' },
    { re: /verify (?:your )?(?:identity|credentials|account)|keep your current password|update details now|confirm (?:your )?(?:account|identity)/gi, kind: 'bad' },
    { re: /https?:\/\/[^\s)]+/gi, kind: 'bad' },
    { re: /dear (?:customer|employee|user|valued customer|client)/gi, kind: 'warn' },
    { re: /unusual activity|temporarily limited/gi, kind: 'warn' },
  ]
  const hits = []
  patterns.forEach(({ re, kind }) => {
    let m
    while ((m = re.exec(message)) !== null) {
      hits.push({ text: m[0], kind })
      if (hits.length > 8) break
    }
  })
  return hits
}

export function analyzeMessage({ channel, sender = '', subject = '', message = '' }) {
  const text = `${sender} ${subject} ${message}`
  const matched = RULES.filter((r) => r.test.test(text))
  const base = 18
  const raw = base + matched.reduce((sum, r) => sum + r.points, 0)
  const riskScore = Math.max(2, Math.min(99, raw))
  const verdict = riskScore >= 70 ? 'Phishing' : riskScore >= 40 ? 'Suspicious' : 'Safe'
  const confidence = Math.max(55, Math.min(99.4, riskScore + (verdict === 'Safe' ? 18 : 4)))
  const confidenceLabel = confidence >= 85 ? 'High Confidence' : confidence >= 65 ? 'Medium Confidence' : 'Low Confidence'
  const reasons = matched.length
    ? matched.slice(0, 4).map((m) => m.title + ': ' + m.noteText())
    : ['No strong phishing patterns were detected by the demo heuristic.']

  // Fix reasons to be plain strings
  const reasonStrings = matched.length
    ? matched.slice(0, 4).map((m) => {
        if (m.title.includes('Urgency')) return 'High-pressure language pushes the recipient to act before verifying.'
        if (m.title.includes('Credential')) return 'The message asks for account verification or credential-related action.'
        if (m.title.includes('lookalike')) return 'A sender or link domain appears impersonated or low-trust.'
        if (m.title.includes('HTTP')) return 'The link uses insecure HTTP instead of HTTPS.'
        if (m.title.includes('External link')) return 'The message contains an external link that should be verified.'
        if (m.title.includes('Generic')) return 'The greeting is generic, which is common in bulk phishing campaigns.'
        if (m.title.includes('Action')) return 'The message uses a call-to-action designed to trigger a quick click.'
        if (m.title.includes('Sensitive')) return 'The message requests sensitive personal or financial information.'
        return 'The message contains a lure pattern often used in scams.'
      })
    : ['No strong phishing patterns were detected by the demo heuristic.', 'No credential-harvest request or lookalike domain was found.', 'Still verify unexpected requests through official channels.']

  const urlMatch = message.match(/https?:\/\/[^\s)]+/i)
  const indicators = matched.map((m) => ({
    title: m.title,
    severity: m.severity,
    icon: m.icon,
    note:
      m.title.includes('External link') && urlMatch ? urlMatch[0] :
      m.title.includes('HTTP') ? 'Uses http:// instead of https://' :
      m.title.includes('lookalike') ? (sender || 'Suspicious sender/domain pattern') :
      m.title.includes('Urgency') ? 'Time pressure / consequence language detected' :
      m.title.includes('Credential') ? 'Credential or account verification request' :
      m.title.includes('Generic') ? 'No personalization' :
      m.title.includes('Action') ? 'Click-through instruction detected' :
      m.title.includes('Sensitive') ? 'Requests sensitive data' :
      'Social-engineering lure pattern',
  }))

  const summary = verdict === 'Phishing'
    ? 'This message shows strong social-engineering patterns consistent with phishing. It combines risk signals that warrant treating it as malicious. (Demo analysis)'
    : verdict === 'Suspicious'
    ? 'This message contains mixed signals. Some patterns warrant caution, but the demo heuristic cannot make a high-confidence determination. (Demo analysis)'
    : 'This message shows no strong phishing indicators in the demo heuristic. Still verify unexpected requests through official channels. (Demo analysis)'

  const recommended = verdict === 'Safe'
    ? ['Verify unexpected requests through an official channel.', 'Do not share credentials or codes via message links.', 'Report anything suspicious to your security/IT team.']
    : ['Do not click links or download attachments from this message.', 'Navigate to the official website directly by typing the known URL.', 'Report this message to your security/IT team or provider.']

  const now = new Date()
  return {
    id: `SCAN-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${String(Math.floor(Math.random()*9000)+1000)}`,
    channel: channel === 'sms' ? 'SMS' : 'Email',
    verdict,
    riskScore,
    confidence: Number(confidence.toFixed(1)),
    confidenceLabel,
    modelAgreement: verdict === 'Safe' ? 'Heuristic demo (no model)' : 'Demo heuristic match',
    analyzedAt: now.toUTCString().replace('GMT', 'UTC'),
    latency: `${Math.floor(18 + Math.random() * 36)}ms (simulated)`,
    sender: sender || (channel === 'sms' ? 'Unknown sender' : 'Unknown sender'),
    subject: subject || (channel === 'sms' ? '(SMS message)' : '(No subject)'),
    message,
    summary,
    indicators,
    reasons: reasonStrings,
    highlights: pickHighlights(message),
    recommended,
    isDemo: true,
  }
}

export function getStoredHistory() {
  // Mock source of truth for now; swap with API/localStorage later.
  return SCAN_HISTORY
}
