import { Link } from 'react-router-dom'
import { Icon } from '../../components/Icons'

const ROWS = [
  { when: '2026-10-24 08:42:15 UTC', channel: 'EMAIL', label: 'Phishing', verdict: 'PHISHING', conf: '98.2%', source: 'Manual paste', to: '/app/results' },
  { when: '2026-10-24 08:31:04 UTC', channel: 'SMS', label: 'Phishing', verdict: 'PHISHING', conf: '93.1%', source: 'Manual paste' },
  { when: '2026-10-24 07:58:40 UTC', channel: 'EMAIL', label: 'Legitimate', verdict: 'LEGITIMATE', conf: '98.7%', source: 'Manual paste' },
  { when: '2026-10-24 07:12:09 UTC', channel: 'EMAIL', label: 'Uncertain', verdict: 'UNCERTAIN', conf: '58.2%', source: 'Manual paste' },
  { when: '2026-10-23 19:44:51 UTC', channel: 'SMS', label: 'Phishing', verdict: 'PHISHING', conf: '91.0%', source: 'Manual paste' },
  { when: '2026-10-23 18:05:33 UTC', channel: 'EMAIL', label: 'Legitimate', verdict: 'LEGITIMATE', conf: '99.1%', source: 'Manual paste' },
  { when: '2026-10-23 16:22:18 UTC', channel: 'EMAIL', label: 'Phishing', verdict: 'PHISHING', conf: '96.4%', source: 'Manual paste' },
  { when: '2026-10-23 14:09:02 UTC', channel: 'SMS', label: 'Legitimate', verdict: 'LEGITIMATE', conf: '88.6%', source: 'Manual paste' },
]

function pill(v) {
  if (v === 'PHISHING') return 'status-pill status-phishing'
  if (v === 'LEGITIMATE') return 'status-pill status-legit'
  return 'status-pill status-uncertain'
}

export default function History() {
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
            <p className="page-lead">Review past scan results and verdicts. This view shows illustrative demo records.</p>
          </div>
          <Link to="/app/scanner" className="btn btn-primary"><Icon name="radar" size={18} />New Scan</Link>
        </div>
      </header>

      <section className="section-block">
        <div className="history-toolbar">
          <div className="history-filters">
            <span className="filter-chip active">All</span>
            <span className="filter-chip">Phishing</span>
            <span className="filter-chip">Legitimate</span>
            <span className="filter-chip">Uncertain</span>
          </div>
          <div className="history-meta">
            <span className="mono-sm text-secondary">8 demo records</span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Channel</th>
                <th>Verdict</th>
                <th className="text-right">Confidence</th>
                <th>Source</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r, i) => (
                <tr key={i}>
                  <td className="td-mono td-muted">{r.when}</td>
                  <td className="td-mono td-muted">{r.channel}</td>
                  <td><span className={pill(r.verdict)}><span className="dot"></span>{r.label}</span></td>
                  <td className="td-mono text-right">{r.conf}</td>
                  <td className="td-muted">{r.source}</td>
                  <td className="text-right">
                    {r.to ? <Link to={r.to} className="table-link">View <Icon name="arrow_forward" size={14} /></Link> : <span className="td-muted">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="body-sm text-secondary" style={{marginTop:12}}>History is illustrative. Connect backend storage to persist real scan records.</p>
      </section>
    </div>
  )
}
