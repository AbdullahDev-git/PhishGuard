import { Icon } from './Icons'

export function ScanForm({
  channel, setChannel,
  sender, setSender,
  subject, setSubject,
  message, setMessage,
  onAnalyze, onLoadSample, onClear,
  canAnalyze, touched,
}) {
  const helper = channel === 'sms'
    ? 'Paste the SMS text. Include the sender number if available.'
    : 'Paste the full email body. Headers/subject are optional but improve context.'

  return (
    <form className="scanner-layout" onSubmit={onAnalyze}>
      <div className="scanner-main">
        <div className="panel-box">
          <div className="panel-head scanner-panel-head">
            <div>
              <h2 className="title-md" style={{ color: 'var(--on-surface)' }}>Message Input</h2>
              <p className="body-sm text-secondary" style={{ marginTop: 4 }}>Select a channel and paste the message content.</p>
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
                <input className="input" value={sender} onChange={(e) => setSender(e.target.value)} placeholder={channel === 'sms' ? '+1 555 014 0000' : 'sender@example.com'} />
              </label>
              {channel === 'email' && (
                <label className="field">
                  <span className="field-label">Subject (optional)</span>
                  <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject line" />
                </label>
              )}
            </div>

            <label className="field">
              <div className="field-label-row">
                <span className="field-label">Message / URL</span>
                <span className="mono-sm text-secondary">{message.length} chars</span>
              </div>
              <textarea className="input textarea" value={message} onChange={(e) => setMessage(e.target.value)} placeholder={helper} rows={14} />
              <span className="field-help">Paste a suspicious URL, full email, or SMS message. {helper}</span>
            </label>

            {touched && !canAnalyze && <p className="form-error">Message content is required.</p>}

            <div className="scanner-actions">
              <div className="scanner-actions-left">
                <button type="button" className="btn btn-secondary" onClick={onLoadSample}><Icon name="description" size={16} />Load Sample</button>
                <button type="button" className="btn btn-ghost" onClick={onClear}>Clear</button>
              </div>
              <button type="submit" className="btn btn-primary" disabled={!canAnalyze}><Icon name="shield" size={18} />Scan Message</button>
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
            <li><span className="side-step-n">3</span><span>Review the verdict, risk score, and reasons.</span></li>
          </ul>
        </div>
        <div className="panel-box panel-pad" style={{ marginTop: 16 }}>
          <span className="kpi-label">DEMO NOTICE</span>
          <p className="body-sm text-secondary" style={{ marginTop: 8 }}>This scanner uses local mock analysis for the UI preview. Connect the trained ML pipeline to enable real model-backed scoring.</p>
        </div>
        <div className="panel-box panel-pad" style={{ marginTop: 16 }}>
          <span className="kpi-label">SUPPORTED CHANNELS</span>
          <div className="channel-cards">
            <div className="channel-card"><Icon name="mail" size={18} className="text-primary" /><div><p className="label-md" style={{ color: 'var(--on-surface)' }}>Email</p><p className="body-sm text-secondary">Headers, body, links</p></div></div>
            <div className="channel-card"><Icon name="sms" size={18} className="text-primary" /><div><p className="label-md" style={{ color: 'var(--on-surface)' }}>SMS</p><p className="body-sm text-secondary">Sender, text, URLs</p></div></div>
          </div>
        </div>
      </div>
    </form>
  )
}
