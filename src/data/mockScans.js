export const SAMPLE_MESSAGES = {
  email: {
    sender: 'security-update@micros0ft-support.co',
    subject: 'URGENT: Password Expires in 2 Hours',
    message: `From: "IT Support" <security-update@micros0ft-support.co>
Subject: URGENT: Password Expires in 2 Hours

Dear Employee,

Your corporate password will expire in 2 hours. Failure to update immediately will result in permanent account suspension and loss of data.

Click here to keep your current password:
http://micros0ft-auth-reset.com/login

IT Security Team`,
  },
  sms: {
    sender: '+1 (555) 014-8821',
    subject: '',
    message: `USPS: Your package US-8821 is held due to an unpaid $1.99 delivery fee. Update details now to avoid return: http://usps-redelivery-pay.info/track`,
  },
}

export const SCAN_HISTORY = [
  { id: 'SCAN-1042', when: '2026-10-24 08:42:15 UTC', channel: 'Email', verdict: 'Phishing', riskScore: 98, confidence: '98.2%', source: 'Manual paste', preview: 'Urgent: Your account access has been suspended' },
  { id: 'SCAN-1041', when: '2026-10-24 08:31:04 UTC', channel: 'SMS', verdict: 'Phishing', riskScore: 93, confidence: '93.1%', source: 'Manual paste', preview: 'USPS: Package held due to unpaid delivery fee' },
  { id: 'SCAN-1040', when: '2026-10-24 07:58:40 UTC', channel: 'Email', verdict: 'Safe', riskScore: 3, confidence: '98.7%', source: 'Manual paste', preview: 'GitHub: [security] New SSH key added to your account' },
  { id: 'SCAN-1039', when: '2026-10-24 07:12:09 UTC', channel: 'Email', verdict: 'Suspicious', riskScore: 58, confidence: '58.2%', source: 'Manual paste', preview: 'Invoice #INV-9021 overdue — confirm wire details' },
  { id: 'SCAN-1038', when: '2026-10-23 19:44:51 UTC', channel: 'SMS', verdict: 'Phishing', riskScore: 91, confidence: '91.0%', source: 'Manual paste', preview: 'Bank alert: unusual sign-in, verify now' },
  { id: 'SCAN-1037', when: '2026-10-23 18:05:33 UTC', channel: 'Email', verdict: 'Safe', riskScore: 4, confidence: '99.1%', source: 'Manual paste', preview: 'Your weekly project summary is ready' },
  { id: 'SCAN-1036', when: '2026-10-23 16:22:18 UTC', channel: 'Email', verdict: 'Phishing', riskScore: 96, confidence: '96.4%', source: 'Manual paste', preview: 'Urgent: Verify your payroll direct deposit within 24h' },
  { id: 'SCAN-1035', when: '2026-10-23 14:09:02 UTC', channel: 'SMS', verdict: 'Safe', riskScore: 11, confidence: '88.6%', source: 'Manual paste', preview: 'Your appointment is confirmed for tomorrow 10:00 AM' },
]

export const DEFAULT_RESULT = {
  id: 'DEMO-2026-10-24-0842',
  channel: 'Email',
  verdict: 'Phishing',
  riskScore: 98,
  confidence: 98.2,
  confidenceLabel: 'High Confidence',
  modelAgreement: '3/3 Models (Demo)',
  analyzedAt: 'Oct 24, 2026 — 08:42:15 UTC',
  latency: '42ms (simulated)',
  sender: 'security-alert@paypa1-support.com',
  subject: 'Urgent: Your account access has been suspended',
  message: `Dear Customer,

We detected unusual activity in your account. Your access has been temporarily limited.

You must verify your identity within 24 hours or your account will be permanently suspended.

Click the link below to restore access immediately:
http://paypal-secure-login-verify.com/auth

Sincerely,
PayPal Security Team`,
  summary: 'This message shows strong social-engineering patterns consistent with credential phishing. It combines urgency, an impersonated brand sender, and a non-official URL. (Demo analysis)',
  indicators: [
    { title: 'Urgency & Fear Tactics', severity: 'critical', note: '"permanently suspended", "within 24 hours"', icon: 'timer' },
    { title: 'Suspicious Link Domain', severity: 'critical', note: 'paypal-secure-login-verify.com (lookalike)', icon: 'link_off' },
    { title: 'Generic Greeting', severity: 'warning', note: '"Dear Customer" (no personalization)', icon: 'person_off' },
    { title: 'Sender Mismatch', severity: 'critical', note: 'Display name implies PayPal; domain is not paypal.com', icon: 'alternate_email' },
  ],
  reasons: [
    'High-pressure deadline language pushes immediate action.',
    'Embedded link points to a lookalike domain instead of the official brand domain.',
    'Message requests identity verification through an external link.',
    'Generic greeting suggests a bulk phishing campaign rather than a personalized notice.',
  ],
  highlights: [
    { text: 'unusual activity in your account', kind: 'warn' },
    { text: 'temporarily limited', kind: 'warn' },
    { text: 'within 24 hours', kind: 'bad' },
    { text: 'permanently suspended', kind: 'bad' },
    { text: 'http://paypal-secure-login-verify.com/auth', kind: 'bad' },
  ],
  recommended: [
    'Do not click links or download attachments from this message.',
    'Navigate to the official website directly by typing the known URL.',
    'Report this message to your security/IT team or email provider.',
  ],
  isDemo: true,
}
