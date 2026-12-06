import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icons'

const EMAIL_SAMPLE = `From: "IT Support" <security-update@micros0ft-support.co>
Subject: URGENT: Password Expires in 2 Hours

Dear Employee,

Your corporate password will expire in 2 hours. Failure to update immediately will result in permanent account suspension and loss of data.

Click here to keep your current password:
http://micros0ft-auth-reset.com/login

IT Security Team`

const SMS_SAMPLE = `USPS: Your package US-8821 is held due to an unpaid $1.99 delivery fee. Update details now to avoid return: http://usps-redelivery-pay.info/track`

function analyzeDemo({ channel, sender, subject, message }) {
  const text = `${sender} ${subject} ${message}`.toLowerCase()
  const rules = [
    { test: /urgent|immediately|within\s+\d+\s+(hour|day)|expire|suspend|permanent/, title: 'Urgency & Fear Tactics', severity: 'critical', note: 'Pressure language pushing immediate action', icon: 'timer', points: 18 },
    { test: /verify|confirm|password|credential|login|account/, title: 'Credential Harvest Intent', severity: 'critical', note: 'Requests verification/login action', icon: 'key', points: 16 },
    { test: /http:\/\//, title: 'Insecure HTTP Link', severity: 'warning', note: 'Uses unencrypted http:// URL', icon: 'lock_open', points: 10 },
    { test: /https?:\/\/[^\s)]+/, title: 'External Link Present', severity: 'warning', note: 'Message contains an external URL', icon: 'link', points: 8 },
    { test: /(micros0ft|paypa1|support-.*\.(co|info|xyz|top))|[^\s]+@[^\s]*\.(co|info|xyz|top)/, title: 'Lookalike / Suspicious Domain', severity: 'critical', note: 'Domain resembles a trusted brand or uses low-trust TLD', icon: 'link_off', points: 20 },
    { test: /dear (customer|employee|user)|valued customer/, title: 'Generic Greeting', severity: 'warning', note: 'No personalization; common phishing pattern', icon: 'person_off', points: 6 },
    { test: /click here|tap here|update details now/, title: 'Action-Forcing CTA', severity: 'warning', note: 'Pushes a click-through action', icon: 'ads_click', points: 8 },
  ]
  const hits = rules.filter(r => r.test.test(text))
  const score = Math.min(99, 35 + hits.reduce((a, h) => a + h.points, 0))
  const hasUrl = /https?:\/\/[^\s)]+/.test(text)
  const verdict = score >= 70 ? 'phishing' : score >= 45 ? 'uncertain' : 'legitimate'
  const confidenceLabel = score >= 85 ? 'High Confidence' : score >= 60 ? 'Medium Confidence' : 'Low Confidence'
  const urlMatch = message.match(/https?:\/\/[^\s)]+/)
  const highlights = []
  const addHighlight = (re, kind) => { const m = message.match(re); if (m && m[0]) highlights.push({ text: m[0], kind }) }
  addHighlight(/within\s+\d+\s+hours?|immediately|permanent(?:ly)?\s+suspended|expires?\s+in\s+\d+\s+hours?/i, 'bad')
  addHighlight(/verify your identity|keep your current password|update details now|confirm/i, 'warn')
  if (urlMatch) highlights.push({ text: urlMatch[0], kind: 'bad' })
  addHighlight(/Dear (Customer|Employee|User)/i, 'warn')

  const rationale = hits.slice(0, 3).map(h => ({
    title: h.title,
    body: h.title === 'Urgency & Fear Tactics'
      ? 'The message uses high-pressure deadlines to reduce careful verification.'
      : h.title === 'Lookalike / Suspicious Domain'
      ? 'The sender/link domain imitates a trusted brand or uses a low-trust pattern, a common credential-harvest tactic.'
      : h.title === 'Credential Harvest Intent'
      ? 'The content pushes the user to verify credentials or restore access through an external action.'
      : 'This pattern is commonly associated with social-engineering messages and increases risk when combined with other indicators.'
  }))
  if (rationale.length === 0) rationale.push({ title: 'No strong phishing patterns detected', body: 'The demo heuristic did not find high-risk language, lookalike domains, or credential-harvest cues. Treat as illustrative, not a security guarantee.' })

  const summary = verdict === 'phishing'
    ? 'This message shows strong social-engineering patterns consistent with phishing. It combines pressure language with suspicious sender/link signals. (Demo analysis)'
    : verdict === 'uncertain'
    ? 'This message contains mixed signals. Some patterns warrant caution, but the demo heuristic cannot make a high-confidence determination. (Demo analysis)'
    : 'This message shows no strong phishing indicators in the demo heuristic. Still verify unexpected requests through official channels. (Demo analysis)'

  return {
    id: `DEMO-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${String(Math.floor(Math.random()*9000)+1000)}`,
    channel: channel === 'sms' ? 'SMS' : 'Email',
    verdict,
    confidence: score,
    confidenceLabel,
    modelAgreement: verdict === 'legitimate' ? 'Heuristic demo (no model)' : 'Demo heuristic match',
    analyzedAt: new Date().toUTCString().replace('GMT','UTC'),
    latency: `${Math.floor(20 + Math.random()*40)}ms (simulated)`,
    sender: sender || (channel === 'sms' ? 'Unknown sender' : 'Unknown sender'),
    subject: subject || (channel === 'sms' ? '(SMS message)' : '(No subject)'),
    message,
    summary,
    indicators: hits.map(h => ({ title: h.title, severity: h.severity, note: h.note, icon: h.icon })),
    rationale,
    highlights,
    recommended: verdict === 'legitimate'
      ? ['Verify unexpected requests through an official channel.', 'Do not share credentials or codes via message links.', 'Report anything suspicious to your security/IT team.']
      : ['Do not click links or download attachments from this message.', 'Navigate to the official website directly by typing the known URL.', 'Report this message to your security/IT team or provider.'],
    isDemo: true,
  }
}

export default function Scanner() {
  const navigate = useNavigate()
  const [channel, setChannel] = useState('email')
  const [sender, setSender] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState(EMAIL_SAMPLE)
  const [touched, setTouched] = useState(false)

  const charCount = message.length
  const canAnalyze = message.trim().length > 0

  const onAnalyze = (e) => {
    e.preventDefault()
    setTouched(true)
    if (!canAnalyze) return
    const result = analyzeDemo({ channel, sender, subject, message })
    navigate('/app/results', { state: { result } })
  }

  const loadSample = () => {
    if (channel === 'sms') {
      setSender('+1 (555) 014-8821')
      setSubject('')
      setMessage(SMS_SAMPLE)
    } else {
      setSender('security-update@micros0ft-support.co')
      setSubject('URGENT: Password Expires in 2 Hours')
      setMessage(EMAIL_SAMPLE)
    }
    setTouched(false)
  }

  const clear = () => { setSender(''); setSubject(''); setMessage(''); setTouched(false) }

  const helper = useMemo(() => {
    if (channel === 'sms') return 'Paste the SMS text. Include the sender number if available.'
    return 'Paste the full email body. Headers/subject are optional but improve context.'
  }, [channel])

  return (
    <div>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <div className="page-eyebrow">
              <span className="eyebrow-primary">SCANNER</span>
              <span className="slash">/</span>
              <span className="eyebrow-muted">DEMO ANALYSIS</span>
            </div>
            <h1 className="page-h1">Know before you trust.</h1>
            <p className="page-lead">Analyze suspicious emails and SMS messages for phishing and scam indicators before you click.</p>
          </div>
        </div>
      </header>

      <section className="section-block">
        <form className="scanner-layout" onSubmit={onAnalyze}>
          <div className="scanner-main">
            <div className="panel-box">
              <div className="panel-head scanner-panel-head">
                <div>
                  <h2 className="title-md" style={{color:'var(--on-surface)'}}>Message Input</h2>
                  <p className="body-sm text-secondary" style={{marginTop:4}}>Select a channel and paste the message content.</p>
                </div>
                <div className="segmented" role="radiogroup" aria-label="Message channel">
                  <button type="button" role="radio" aria-checked={channel === 'email'} className={`segmented-btn ${channel === 'email' ? 'active' : ''}`} onClick={() => setChannel('email')}>
                    <Icon name="mail" size={16} />Email
                  </button>
                  <button type="button" role="radio" aria-checked={channel === 'sms'} className={`segmented-btn ${channel === 'sms' ? 'active' : ''}`} onClick={() => setChannel('sms')}>
                    <Icon name="sms" size={16} />SMS
                  </button>
                </div>
              </div>

              <div className="panel-pad scanner-form">
                <div className="field-grid">
                  <label className="field">
                    <span className="field-label">{channel === 'sms' ? 'Sender Number (optional)' : 'Sender (optional)'}</span>
                    <input className="input" value={sender} onChange={e => setSender(e.target.value)} placeholder={channel === 'sms' ? '+1 555 014 0000' : 'sender@example.com'} />
                  </label>
                  {channel === 'email' && (
                    <label className="field">
                      <span className="field-label">Subject (optional)</span>
                      <input className="input" value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject line" />
                    </label>
                  )}
                </div>

                <label className="field">
                  <div className="field-label-row">
                    <span className="field-label">Message Content</span>
                    <span className="mono-sm text-secondary">{charCount} chars</span>
                  </div>
                  <textarea className="input textarea" value={message} onChange={e => setMessage(e.target.value)} placeholder={helper} rows={14} />
                  <span className="field-help">{helper}</span>
                </label>

                {touched && !canAnalyze && <p className="form-error">Message content is required.</p>}

                <div className="scanner-actions">
                  <div className="scanner-actions-left">
                    <button type="button" className="btn btn-secondary" onClick={loadSample}><Icon name="description" size={16} />Load Sample</button>
                    <button type="button" className="btn btn-ghost" onClick={clear}>Clear</button>
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={!canAnalyze}><Icon name="shield" size={18} />Analyze Message</button>
                </div>
              </div>
            </div>
          </div>

          <div className="scanner-side">
            <div className="panel-box panel-pad">
              <span className="kpi-label">HOW IT WORKS</span>
              <ul className="side-steps">
                <li><span className="side-step-n">1</span><span>Paste the message and choose Email or SMS.</span></li>
                <li><span className="side-step-n">2</span><span>We run a demo heuristic to flag phishing patterns.</span></li>
                <li><span className="side-step-n">3</span><span>Review the verdict, indicators, and recommended actions.</span></li>
              </ul>
            </div>
            <div className="panel-box panel-pad" style={{marginTop:16}}>
              <span className="kpi-label">DEMO NOTICE</span>
              <p className="body-sm text-secondary" style={{marginTop:8}}>This scanner uses a local demo heuristic for the UI preview. Connect the trained ML pipeline to enable real model-backed scoring.</p>
            </div>
            <div className="panel-box panel-pad" style={{marginTop:16}}>
              <span className="kpi-label">SUPPORTED CHANNELS</span>
              <div className="channel-cards">
                <div className="channel-card"><Icon name="mail" size={18} className="text-primary" /><div><p className="label-md" style={{color:'var(--on-surface)'}}>Email</p><p className="body-sm text-secondary">Headers, body, links</p></div></div>
                <div className="channel-card"><Icon name="sms" size={18} className="text-primary" /><div><p className="label-md" style={{color:'var(--on-surface)'}}>SMS</p><p className="body-sm text-secondary">Sender, text, URLs</p></div></div>
              </div>
            </div>
          </div>
        </form>
      </section>
    </div>
  )
}
