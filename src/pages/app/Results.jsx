import { Link, useLocation } from 'react-router-dom'
import { Icon } from '../../components/Icons'

const DEFAULT_RESULT = {
  id: 'DEMO-2026-10-24-0842',
  channel: 'Email',
  verdict: 'phishing',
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
  rationale: [
    { title: 'Urgency Language', body: 'The message uses high-pressure deadlines ("within 24 hours", "immediately") to reduce careful verification.' },
    { title: 'Lookalike Domain Pattern', body: 'The embedded URL imitates a trusted brand but uses a non-official domain, a common credential-harvest tactic.' },
    { title: 'Credential Harvest Intent', body: 'The call-to-action pushes the user to "verify identity" via an external link rather than an official app or known domain.' },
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
}

function verdictMeta(verdict) {
  if (verdict === 'legitimate') return { label: 'Legitimate', icon: 'verified_user', tone: 'safe', confClass: 'text-safe', badge: 'badge-success' }
  if (verdict === 'uncertain') return { label: 'Suspicious / Uncertain', icon: 'warning', tone: 'warn', confClass: 'text-warn', badge: 'badge-warning' }
  return { label: 'Phishing Detected', icon: 'gpp_bad', tone: 'danger', confClass: 'text-danger', badge: 'badge-danger' }
}

function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') }

function HighlightedMessage({ message, highlights }) {
  if (!highlights || highlights.length === 0) return <>{message}</>
  // Build a simple highlighter by splitting on matched phrases (first occurrence strategy per phrase).
  let remaining = message
  const parts = []
  // We'll walk through the message and mark ranges.
  const ranges = []
  highlights.forEach(h => {
    const idx = message.toLowerCase().indexOf(h.text.toLowerCase())
    if (idx !== -1) ranges.push({ start: idx, end: idx + h.text.length, kind: h.kind })
  })
  ranges.sort((a,b) => a.start - b.start)
  // merge overlaps
  const merged = []
  ranges.forEach(r => {
    const last = merged[merged.length - 1]
    if (!last || r.start > last.end) merged.push({ ...r })
    else { last.end = Math.max(last.end, r.end); if (r.kind === 'bad') last.kind = 'bad' }
  })
  let cursor = 0
  merged.forEach((r, i) => {
    if (r.start > cursor) parts.push(<span key={`t-${i}`}>{message.slice(cursor, r.start)}</span>)
    parts.push(<mark key={`m-${i}`} className={r.kind === 'bad' ? 'hl-bad' : 'hl-warn'}>{message.slice(r.start, r.end)}</mark>)
    cursor = r.end
  })
  if (cursor < message.length) parts.push(<span key="tail">{message.slice(cursor)}</span>)
  return <>{parts.length ? parts : message}</>
}

export default function Results() {
  const location = useLocation()
  const result = location.state?.result || DEFAULT_RESULT
  const meta = verdictMeta(result.verdict)
  const isDemo = !location.state?.result || result.isDemo !== false

  return (
    <div>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <div className="page-eyebrow">
              <span className="eyebrow-primary">THREAT ASSESSMENT</span>
              <span className="slash">/</span>
              <span className="eyebrow-muted">{result.channel?.toUpperCase() || 'EMAIL'} SCAN</span>
            </div>
            <h1 className="page-h1">Analysis Results</h1>
          </div>
          <div className="results-header-meta">
            <span className="eyebrow-muted" style={{display:'flex',alignItems:'center',gap:8}}>
              <span className="live-dot" aria-hidden="true"></span>Analysis Complete
            </span>
            <span className="mono-sm text-secondary">Analyzed: {result.analyzedAt}</span>
          </div>
        </div>
      </header>

      <section className="section-block">
        <div className={`verdict-panel verdict-${meta.tone}`}>
          <div className="verdict-main">
            <div className="verdict-icon-wrap">
              <Icon name={meta.icon} size={40} />
            </div>
            <div className="verdict-copy">
              <div className="verdict-title-row">
                <h2 className={`verdict-title ${meta.confClass}`}>{meta.label}</h2>
                <span className={`badge ${meta.badge} badge-mono`}>{result.confidenceLabel}</span>
              </div>
              <p className="body-md text-secondary verdict-summary">
                {result.summary}
                {isDemo && <span className="demo-inline"> Demo output.</span>}
              </p>
              <div className="verdict-tags">
                <span className="meta-tag"><Icon name="psychology" size={14} />{result.modelAgreement}</span>
                <span className="meta-tag"><Icon name="bolt" size={14} />Inference: {result.latency}</span>
                <span className="meta-tag"><Icon name="science" size={14} />Illustrative demo</span>
              </div>
            </div>
          </div>
          <div className="verdict-score">
            <span className="kpi-label">CONFIDENCE SCORE</span>
            <div className="score-row">
              <span className={`score-num ${meta.confClass}`}>{Number(result.confidence).toFixed(1)}</span>
              <span className="score-denom">/100</span>
            </div>
            <div className="score-bar"><div className={`score-fill score-fill-${meta.tone}`} style={{width:`${Math.min(100, result.confidence)}%`}}></div></div>
            <div className="verdict-actions">
              <Link to="/app/scanner" className="btn btn-secondary btn-sm"><Icon name="refresh" size={16} />Scan Another</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block results-grid">
        <div className="results-left">
          <div className="panel-box">
            <div className="panel-head">
              <h3 className="title-md" style={{color:'var(--on-surface)', display:'flex', alignItems:'center', gap:8}}>
                <Icon name="subject" size={18} className="text-secondary" />Analyzed Content
              </h3>
              <span className="mono-sm text-secondary">{result.channel?.toUpperCase()} BODY</span>
            </div>
            <div className="message-preview">
              <div className="message-preview-meta">
                {result.sender && <span><span className="meta-key">From:</span> <span className="text-danger-soft">{result.sender}</span></span>}
                {result.subject && <span><span className="meta-key">Subject:</span> {result.subject}</span>}
              </div>
              <div className="message-body">
                <HighlightedMessage message={result.message} highlights={result.highlights} />
              </div>
            </div>
            <div className="message-legend">
              <span className="legend-item"><span className="swatch swatch-bad"></span>High-risk indicator</span>
              <span className="legend-item"><span className="swatch swatch-warn"></span>Suspicious pattern</span>
            </div>
          </div>

          <div style={{marginTop:24}}>
            <h3 className="title-md" style={{color:'var(--on-surface)', marginBottom:16}}>Detection Rationale</h3>
            <div className="rationale-list">
              {result.rationale.map((r, i) => (
                <div className="rationale-item" key={i}>
                  <span className="rationale-num">{String(i + 1).padStart(2,'0')}</span>
                  <div>
                    <p className="rationale-title">{r.title}</p>
                    <p className="body-sm text-secondary" style={{marginTop:4}}>{r.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="results-right">
          <div className="panel-box">
            <div className="panel-head">
              <h3 className="label-md text-secondary" style={{letterSpacing:'0.6px'}}>SUSPICIOUS INDICATORS</h3>
              <span className={`badge ${result.indicators.length ? 'badge-danger' : 'badge-success'} badge-mono`}>{result.indicators.length} FOUND</span>
            </div>
            <div className="indicator-list">
              {result.indicators.map((ind, i) => (
                <div className="indicator-item" key={i}>
                  <div className={`indicator-icon ind-${ind.severity}`}>
                    <Icon name={ind.icon || 'warning'} size={16} />
                  </div>
                  <div>
                    <p className="indicator-title">{ind.title}</p>
                    <p className="indicator-note">{ind.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-box" style={{marginTop:24}}>
            <div className="panel-head">
              <h3 className="label-md text-secondary" style={{letterSpacing:'0.6px'}}>RECOMMENDED ACTIONS</h3>
            </div>
            <ul className="action-list">
              {result.recommended.map((a, i) => (
                <li key={i}><Icon name="check_circle" size={16} className="text-primary" /><span>{a}</span></li>
              ))}
            </ul>
          </div>

          <div className="panel-box meta-panel" style={{marginTop:24}}>
            <div className="panel-head">
              <h3 className="label-md text-secondary" style={{letterSpacing:'0.6px'}}>ANALYSIS METADATA</h3>
            </div>
            <div className="meta-rows">
              <div className="meta-row"><span>Scan ID</span><span className="mono-md text-primary">{result.id}</span></div>
              <div className="meta-row"><span>Engine</span><span className="mono-md">Demo heuristic / UI preview</span></div>
              <div className="meta-row"><span>Latency</span><span className="mono-md">{result.latency}</span></div>
              <div className="meta-row"><span>Channel</span><span className="mono-md">{result.channel}</span></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
