import { Link } from 'react-router-dom'
import { Icon } from './Icons'

function verdictMeta(verdict) {
  if (verdict === 'Safe' || verdict === 'Legitimate') return { label: 'Safe / Legitimate', icon: 'verified_user', tone: 'safe', confClass: 'text-safe', badge: 'badge-success' }
  if (verdict === 'Suspicious' || verdict === 'Uncertain') return { label: 'Suspicious', icon: 'warning', tone: 'warn', confClass: 'text-warn', badge: 'badge-warning' }
  return { label: 'Phishing Detected', icon: 'gpp_bad', tone: 'danger', confClass: 'text-danger', badge: 'badge-danger' }
}

function HighlightedMessage({ message, highlights }) {
  if (!highlights || highlights.length === 0) return <>{message}</>
  const ranges = []
  highlights.forEach((h) => {
    const idx = message.toLowerCase().indexOf(h.text.toLowerCase())
    if (idx !== -1) ranges.push({ start: idx, end: idx + h.text.length, kind: h.kind })
  })
  ranges.sort((a, b) => a.start - b.start)
  const merged = []
  ranges.forEach((r) => {
    const last = merged[merged.length - 1]
    if (!last || r.start > last.end) merged.push({ ...r })
    else { last.end = Math.max(last.end, r.end); if (r.kind === 'bad') last.kind = 'bad' }
  })
  const parts = []
  let cursor = 0
  merged.forEach((r, i) => {
    if (r.start > cursor) parts.push(<span key={`t-${i}`}>{message.slice(cursor, r.start)}</span>)
    parts.push(<mark key={`m-${i}`} className={r.kind === 'bad' ? 'hl-bad' : 'hl-warn'}>{message.slice(r.start, r.end)}</mark>)
    cursor = r.end
  })
  if (cursor < message.length) parts.push(<span key="tail">{message.slice(cursor)}</span>)
  return <>{parts.length ? parts : message}</>
}

export function ResultCard({ result, compact = false }) {
  const meta = verdictMeta(result.verdict)
  return (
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
            {result.isDemo && <span className="demo-inline"> Demo output.</span>}
          </p>
          <div className="verdict-tags">
            <span className="meta-tag"><Icon name="psychology" size={14} />{result.modelAgreement}</span>
            <span className="meta-tag"><Icon name="bolt" size={14} />Inference: {result.latency}</span>
            <span className="meta-tag"><Icon name="percent" size={14} />Risk score: {result.riskScore}/100</span>
          </div>
        </div>
      </div>
      <div className="verdict-score">
        <span className="kpi-label">RISK SCORE</span>
        <div className="score-row">
          <span className={`score-num ${meta.confClass}`}>{result.riskScore}</span>
          <span className="score-denom">/100</span>
        </div>
        <div className="score-bar"><div className={`score-fill score-fill-${meta.tone}`} style={{ width: `${Math.min(100, result.riskScore)}%` }}></div></div>
        <div className="verdict-actions">
          <Link to="/app/scanner" className="btn btn-secondary btn-sm"><Icon name="refresh" size={16} />Scan Another</Link>
        </div>
      </div>
    </div>
  )
}

export function ResultDetails({ result }) {
  return (
    <section className="section-block results-grid">
      <div className="results-left">
        <div className="panel-box">
          <div className="panel-head">
            <h3 className="title-md" style={{ color: 'var(--on-surface)', display: 'flex', alignItems: 'center', gap: 8 }}>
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

        <div style={{ marginTop: 24 }}>
          <h3 className="title-md" style={{ color: 'var(--on-surface)', marginBottom: 16 }}>Why this verdict</h3>
          <div className="rationale-list">
            {result.reasons.map((r, i) => (
              <div className="rationale-item" key={i}>
                <span className="rationale-num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <p className="rationale-title">{r}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="results-right">
        <div className="panel-box">
          <div className="panel-head">
            <h3 className="label-md text-secondary" style={{ letterSpacing: '0.6px' }}>SUSPICIOUS INDICATORS</h3>
            <span className={`badge ${result.indicators.length ? 'badge-danger' : 'badge-success'} badge-mono`}>{result.indicators.length} FOUND</span>
          </div>
          <div className="indicator-list">
            {result.indicators.length === 0 && <div className="indicator-item"><p className="indicator-note">No strong indicators flagged by the demo heuristic.</p></div>}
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

        <div className="panel-box" style={{ marginTop: 24 }}>
          <div className="panel-head">
            <h3 className="label-md text-secondary" style={{ letterSpacing: '0.6px' }}>RECOMMENDED ACTIONS</h3>
          </div>
          <ul className="action-list">
            {result.recommended.map((a, i) => (
              <li key={i}><Icon name="check_circle" size={16} className="text-primary" /><span>{a}</span></li>
            ))}
          </ul>
        </div>

        <div className="panel-box meta-panel" style={{ marginTop: 24 }}>
          <div className="panel-head">
            <h3 className="label-md text-secondary" style={{ letterSpacing: '0.6px' }}>ANALYSIS METADATA</h3>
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
  )
}
