import { useMemo, useState } from 'react'
import Icon from '../components/Icons'
import ShieldVisual from '../components/ShieldVisual'
import { api } from '../lib/api'
import { SAMPLES, savePreview } from '../lib/store'

const MAX = { email: 20000, sms: 1600 }

/* Split message text and wrap every matched suspicious phrase in <mark>. */
function highlight(text, matched) {
  const phrases = [...new Set((matched || []).filter((p) => p && p.trim()))]
    .sort((a, b) => b.length - a.length)
    .map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

  if (!phrases.length) return text

  // One capturing group → split() yields [text, match, text, match, …]
  const re = new RegExp(`(${phrases.join('|')})`, 'gi')
  const parts = text.split(re)
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark className="hl" key={i}>
        {part}
      </mark>
    ) : (
      part
    ),
  )
}

function verdictTone(label) {
  const l = (label || '').toLowerCase()
  if (l.includes('phish') || l.includes('spam')) return 'threat'
  if (l.includes('ham') || l.includes('safe') || l.includes('legit')) return 'safe'
  return 'caution'
}

function Dial({ confidence, tone }) {
  const r = 56
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(1, confidence))
  return (
    <div className="res-dial">
      <svg viewBox="0 0 132 132" aria-hidden="true">
        <circle className="res-dial-track" cx="66" cy="66" r={r} />
        <circle
          className={`res-dial-arc ${tone}`}
          cx="66"
          cy="66"
          r={r}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
        />
      </svg>
      <span className="res-dial-num">
        {Math.round(pct * 100)}%
      </span>
      <span className="res-dial-cap">MODEL CONFIDENCE</span>
    </div>
  )
}

const STEPS = [
  'Message input',
  'Text preprocessing',
  'TF-IDF features',
  'ML classification',
  'Risk analysis',
]

export default function Scanner() {
  const [mode, setMode] = useState('email')
  const [sender, setSender] = useState('')
  const [subject, setSubject] = useState('')
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  const max = MAX[mode]
  const over = text.length > max
  const canAnalyze = text.trim().length > 0 && !over && !busy

  const matched = useMemo(
    () => (result ? result.indicators.flatMap((i) => i.matched || []) : []),
    [result],
  )

  async function analyze() {
    if (!canAnalyze) return
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const res =
        mode === 'email'
          ? await api.analyzeEmail(text)
          : await api.analyzeSms(text)
      setResult(res)
      savePreview(res.prediction_id, text)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  function loadSample(sample) {
    setMode(sample.mode || mode)
    setText(sample.text)
    setSender(sample.sender || '')
    setSubject(sample.subject || '')
    setError(null)
    setResult(null)
  }

  const samples = SAMPLES[mode].map((s) => ({ ...s, mode }))

  const tone = result ? verdictTone(result.predicted_class) : 'caution'
  const stepIndex = busy ? 3 : result ? 5 : 0

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Message Scanner</span>
          <h1 className="page-title">Know before you trust.</h1>
          <p className="page-sub">
            Inspect suspicious messages with machine learning.
          </p>
        </div>
        <div className="page-meta">
          {mode === 'email' ? 'EMAIL MODEL' : 'SMS MODEL'}
          <br />
          TF-IDF + LINEAR SVM
          <br />
          MAX {max.toLocaleString()} CHARS
        </div>
      </header>

      <div className="sc-grid">
        {/* Input panel */}
        <div>
          <section className="sc-panel">
            <div className="sc-panel-inner">
              <div className="sc-modes">
                <button
                  type="button"
                  className={`sc-mode ${mode === 'email' ? 'on' : ''}`}
                  onClick={() => {
                    setMode('email')
                    setResult(null)
                    setError(null)
                  }}
                >
                  <Icon name="mail" />
                  Email
                </button>
                <button
                  type="button"
                  className={`sc-mode ${mode === 'sms' ? 'on' : ''}`}
                  onClick={() => {
                    setMode('sms')
                    setResult(null)
                    setError(null)
                  }}
                >
                  <Icon name="message" />
                  SMS
                </button>
                <span className="sc-mode-note">MODE SELECTOR</span>
              </div>

              {mode === 'email' && (
                <div className="sc-fields">
                  <label className="field">
                    <span className="field-label">Sender (optional)</span>
                    <input
                      className="input"
                      value={sender}
                      onChange={(e) => setSender(e.target.value)}
                      placeholder="security@bank-verify.com"
                      spellCheck={false}
                    />
                  </label>
                  <label className="field">
                    <span className="field-label">Subject (optional)</span>
                    <input
                      className="input"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="URGENT: action required"
                    />
                  </label>
                </div>
              )}

              <label className="field">
                <span className="field-label">
                  {mode === 'email' ? 'Email body' : 'Message text'}
                </span>
                <span className="sc-textarea-wrap">
                  <textarea
                    className="textarea"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={
                      mode === 'email'
                        ? 'Paste the full email text here — headers, body and links…'
                        : 'Paste the SMS text here…'
                    }
                    spellCheck={false}
                  />
                  <span className={`sc-counter ${over ? 'over' : ''}`}>
                    {text.length.toLocaleString()} / {max.toLocaleString()}
                  </span>
                </span>
              </label>

              <div className="sc-samples">
                <span className="sc-samples-label">DEMO SAMPLES —</span>
                {samples.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    className="sc-sample"
                    onClick={() => loadSample(s)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {error && (
                <div className="sc-error">
                  <Icon name="alert" />
                  <span>{error}</span>
                </div>
              )}

              <div className="sc-actions">
                <button
                  type="button"
                  className="btn btn-lime sc-analyze"
                  onClick={analyze}
                  disabled={!canAnalyze}
                >
                  {busy ? 'Analyzing…' : 'Analyze Message'}
                  <Icon name="arrowRight" />
                </button>
                <span className="sc-privacy">
                  <Icon name="shield" />
                  Processed by the local backend — message text stays in this
                  browser.
                </span>
              </div>
            </div>
          </section>

          {/* ---------------- Results ---------------- */}
          {result && (
            <section className="res">
              <div className="res-bar">
                <span className="res-bar-label">
                  <span className="dot dot-live" />
                  THREAT INTELLIGENCE REPORT
                </span>
                <span className="mono" style={{ fontSize: 10, color: 'var(--muted-dim)' }}>
                  ID {result.prediction_id.slice(0, 8).toUpperCase()}
                </span>
              </div>

              <div className="res-body">
                <div className="res-verdict">
                  <div>
                    <div className="res-label">CLASSIFICATION</div>
                    <div className={`res-verdict-txt ${tone}`}>
                      {result.predicted_class}
                    </div>
                    <div className="res-pills">
                      <span
                        className={`pill ${
                          result.risk_level === 'High'
                            ? 'pill-high'
                            : result.risk_level === 'Medium'
                              ? 'pill-medium'
                              : 'pill-low'
                        }`}
                      >
                        {result.risk_level} risk
                      </span>
                      <span
                        className={`pill ${tone === 'threat' ? 'pill-threat' : 'pill-safe'}`}
                      >
                        {result.indicator_count} indicator
                        {result.indicator_count === 1 ? '' : 's'}
                      </span>
                      <span className="pill pill-safe">
                        {result.message_type.toUpperCase()} MODEL
                      </span>
                    </div>
                  </div>
                  <Dial confidence={result.confidence} tone={tone} />
                </div>

                <div className="res-explain">{result.explanation}</div>

                <div className="res-cols">
                  <div>
                    <div className="res-label">SUSPICIOUS INDICATORS</div>
                    {result.indicators.length === 0 ? (
                      <p className="ind-none">
                        No rule-based indicators matched this message. That does
                        not guarantee it is safe — only that no known scam
                        patterns were detected in the text.
                      </p>
                    ) : (
                      <ul className="ind-list">
                        {result.indicators.map((ind) => (
                          <li key={ind.category} className="ind-item">
                            <span
                              className={`ind-icon ${
                                ind.category === 'suspicious_url' ? '' : 'warn'
                              }`}
                            >
                              <Icon
                                name={
                                  ind.category === 'suspicious_url'
                                    ? 'link'
                                    : ind.category === 'urgency'
                                      ? 'zap'
                                      : 'alert'
                                }
                              />
                            </span>
                            <span>
                              <span className="ind-label">{ind.label}</span>
                              <span className="ind-detail">{ind.detail}</span>
                              {ind.matched && ind.matched.length > 0 && (
                                <span className="ind-matched">
                                  {ind.matched.map((m) => (
                                    <span key={m}>{m}</span>
                                  ))}
                                </span>
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <div className="res-label">HIGHLIGHTED MESSAGE</div>
                    <div className="res-msg">
                      <p className="res-msg-text">{highlight(text, matched)}</p>
                      <div className="res-msg-meta">
                        {sender && (
                          <span>
                            FROM <b>{sender}</b>
                          </span>
                        )}
                        {subject && (
                          <span>
                            SUBJECT <b>{subject}</b>
                          </span>
                        )}
                        <span>
                          LENGTH <b>{text.length.toLocaleString()} chars</b>
                        </span>
                        <span>
                          RISK <b>{result.risk_level}</b>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mono" style={{ fontSize: 9.5, letterSpacing: '0.14em', color: 'var(--muted-dim)', lineHeight: 1.8 }}>
                  CONFIDENCE IS A STATISTICAL ESTIMATE FROM THE MODEL, NOT A
                  GUARANTEE OF REAL-WORLD SAFETY. INDICATORS ARE TEXT SIGNALS,
                  NOT PROOF OF MALICIOUSNESS.
                </p>
              </div>
            </section>
          )}
        </div>

        {/* Side panel */}
        <aside className="sc-side">
          <ShieldVisual
            state={busy ? 'scanning' : result ? 'done' : 'idle'}
            readout={
              busy
                ? 'SCANNING…'
                : result
                  ? tone === 'threat'
                    ? 'THREAT DETECTED'
                    : 'SCAN COMPLETE · CLEAN'
                  : 'AWAITING SCAN'
            }
          />

          <div className="sc-steps">
            <div className="sc-steps-title">ANALYSIS PIPELINE</div>
            {STEPS.map((step, i) => (
              <div
                key={step}
                className={`sc-step ${i < stepIndex ? 'done' : ''} ${
                  busy && i === 3 ? 'on' : ''
                }`}
              >
                <span className="sc-step-n">
                  {i < stepIndex ? '✓' : String(i + 1).padStart(2, '0')}
                </span>
                {step}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  )
}
