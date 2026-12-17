import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../../components/Icons'
import { getStoredHistory } from '../../lib/mockScan'

function pill(verdict) {
  if (verdict === 'Phishing') return 'status-pill status-phishing'
  if (verdict === 'Safe') return 'status-pill status-legit'
  return 'status-pill status-uncertain'
}

export default function History() {
  const [filter, setFilter] = useState('All')
  const rows = useMemo(() => getStoredHistory(), [])
  const filtered = rows.filter((r) => filter === 'All' ? true : r.verdict === filter)

  return (
    <div>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <div className="page-eyebrow">
              <span className="eyebrow-primary">INVESTIGATION LOG</span>
              <span className="slash">/</span>
              <span className="eyebrow-muted">DEMO DATA</span>
            </div>
            <h1 className="page-h1">Detection History</h1>
            <p className="page-lead">Review past scan results, risk scores, and verdicts. This view shows illustrative demo records.</p>
          </div>
          <Link to="/app/scanner" className="btn btn-primary"><Icon name="radar" size={18} />New Scan</Link>
        </div>
      </header>

      <section className="section-block">
        <div className="history-toolbar">
          <div className="history-filters">
            {['All', 'Phishing', 'Suspicious', 'Safe'].map((f) => (
              <button key={f} type="button" className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
            ))}
          </div>
          <div className="history-meta">
            <span className="mono-sm text-secondary">{filtered.length} of {rows.length} demo records</span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Message</th>
                <th>Channel</th>
                <th>Verdict</th>
                <th className="text-right">Risk</th>
                <th className="text-right">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id}>
                  <td className="td-mono td-muted">{r.when}</td>
                  <td>
                    <div className="history-msg">
                      <span className="history-preview">{r.preview}</span>
                      <span className="history-id mono-sm text-secondary">{r.id}</span>
                    </div>
                  </td>
                  <td className="td-mono td-muted">{r.channel.toUpperCase()}</td>
                  <td><span className={pill(r.verdict)}><span className="dot"></span>{r.verdict}</span></td>
                  <td className="td-mono text-right">{r.riskScore}/100</td>
                  <td className="td-mono text-right">{r.confidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="body-sm text-secondary" style={{ marginTop: 12 }}>History is illustrative mock data. Connect backend storage to persist real scan records.</p>
      </section>
    </div>
  )
}
