import { Link, useOutletContext } from 'react-router-dom'
import Icon from '../components/Icons'
import { api } from '../lib/api'
import { useAsync, timeAgo } from '../lib/hooks'

function verdictFor(stats) {
  if (!stats || stats.total_analyzed === 0) {
    return { num: '—', txt: 'No messages analyzed yet', threat: false }
  }
  const threat = stats.suspicious_count > stats.safe_count
  return {
    num: stats.suspicious_count > 0 ? `${stats.suspicious_count}` : `${stats.safe_count}`,
    txt:
      stats.suspicious_count > 0
        ? `${stats.suspicious_count} of ${stats.total_analyzed} messages flagged as threats`
        : `All ${stats.total_analyzed} messages classified safe so far`,
    threat,
  }
}

export default function Overview() {
  const { online } = useOutletContext()
  const { data: stats, loading: sLoading } = useAsync(() => api.statistics(), [])
  const { data: health } = useAsync(() => api.health(), [])
  const { data: models } = useAsync(() => api.models().catch(() => null), [])

  const v = verdictFor(stats)

  const dist = stats
    ? [
        { key: 'Safe', val: stats.safe_count || 0, threat: false },
        { key: 'Suspicious', val: stats.suspicious_count || 0, threat: true },
      ]
    : []
  const distMax = Math.max(1, ...dist.map((d) => d.val))

  const risk = stats?.risk_distribution || {}
  const recent = stats?.recent_activity || []
  const modelEntries = models ? Object.entries(models.models) : []

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Command Center</span>
          <h1 className="page-title">Security, at a glance.</h1>
          <p className="page-sub">
            Live view of every message PhishGuard has inspected, what the models
            flagged, and whether the detection engine is healthy.
          </p>
        </div>
        <div className="page-meta">
          {online ? 'ENGINE · ONLINE' : 'ENGINE · OFFLINE'}
          <br />
          {health ? `API v${health.version}` : 'API UNREACHABLE'}
          <br />
          {stats ? `${stats.total_analyzed} SCANS RECORDED` : 'LOADING…'}
        </div>
      </header>

      {/* Summary + distribution */}
      <div className="ov-top">
        <section className="ov-summary">
          <div className="ov-summary-label">THREAT DETECTION SUMMARY</div>
          <div className="ov-verdict">
            <span className={`ov-verdict-num ${v.threat ? 'is-threat' : ''}`}>
              {sLoading && !stats ? '…' : v.num}
            </span>
            <span className="ov-verdict-txt">{v.txt}</span>
          </div>
          <p>
            {stats && stats.total_analyzed > 0
              ? `Across email and SMS, the last 24 hours saw ${stats.recent_24h} new ${
                  stats.recent_24h === 1 ? 'scan' : 'scans'
                }. Risk levels combine model confidence with rule-based indicators.`
              : 'Analyze a message in the Scanner to populate this command center. Statistics are aggregated from the local detection history.'}
          </p>
        </section>

        <section className="ov-dist">
          <div className="ov-dist-title">THREAT DISTRIBUTION</div>
          {stats && stats.total_analyzed === 0 ? (
            <p className="ov-dist-empty">
              Nothing to plot yet. Once messages are analyzed, the split between
              safe and suspicious classifications appears here.
            </p>
          ) : (
            dist.map((d) => (
              <div key={d.key} className="ov-dist-row">
                <span className="ov-dist-name">{d.key}</span>
                <span className={`ov-dist-track ${d.threat ? 'is-threat' : ''}`}>
                  <i style={{ width: `${(d.val / distMax) * 100}%` }} />
                </span>
                <span className="ov-dist-val">{d.val}</span>
              </div>
            ))
          )}
          {stats && stats.total_analyzed > 0 && (
            <div className="ov-dist-row" style={{ marginTop: 22, marginBottom: 0 }}>
              <span className="ov-dist-name">Risk split</span>
              <span className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>
                LOW {risk.Low || 0} · MED {risk.Medium || 0} · HIGH {risk.High || 0}
              </span>
              <span className="ov-dist-val">{stats.total_analyzed}</span>
            </div>
          )}
        </section>
      </div>

      {/* KPI strip */}
      <div className="ov-kpis">
        <div className="kpi">
          <div className="kpi-label">TOTAL ANALYZED</div>
          <div className="kpi-num">{stats ? stats.total_analyzed : '—'}</div>
          <div className="kpi-sub">all time</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">EMAIL SCANS</div>
          <div className="kpi-num accent">{stats ? stats.email_count : '—'}</div>
          <div className="kpi-sub">email model</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">SMS SCANS</div>
          <div className="kpi-num">{stats ? stats.sms_count : '—'}</div>
          <div className="kpi-sub">sms model</div>
        </div>
        <div className="kpi">
          <div className="kpi-label">LAST 24 HOURS</div>
          <div className={`kpi-num ${stats?.recent_24h > 0 ? 'warning' : ''}`}>
            {stats ? stats.recent_24h : '—'}
          </div>
          <div className="kpi-sub">new scans</div>
        </div>
      </div>

      {/* Recent + model status */}
      <div className="ov-bottom">
        <section className="ov-panel">
          <div className="ov-panel-head">
            <span className="ov-panel-title">Recent scans</span>
            <Link to="/app/history" className="ov-panel-link">
              FULL LOG
              <Icon name="arrowRight" />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="empty">
              <span className="empty-icon">
                <Icon name="crosshair" />
              </span>
              <h4>No scans recorded yet</h4>
              <p>
                The detection log is empty. Run your first analysis in the
                Scanner and it will show up here instantly.
              </p>
              <Link to="/app/scanner" className="btn btn-lime btn-sm">
                Open Scanner
                <Icon name="arrowRight" size={14} />
              </Link>
            </div>
          ) : (
            recent.slice(0, 6).map((item) => (
              <div key={item.prediction_id} className="ov-recent-row">
                <span className="ov-recent-type">
                  {item.message_type.toUpperCase()}
                </span>
                <span className="ov-recent-text">
                  {item.predicted_label} · {item.indicator_count} indicator
                  {item.indicator_count === 1 ? '' : 's'}
                </span>
                <span>
                  <span
                    className={`pill ${
                      item.risk_level === 'High'
                        ? 'pill-high'
                        : item.risk_level === 'Medium'
                          ? 'pill-medium'
                          : 'pill-low'
                    }`}
                  >
                    {item.risk_level} risk
                  </span>
                </span>
                <span className="ov-recent-time">{timeAgo(item.created_at)}</span>
              </div>
            ))
          )}
        </section>

        <section className="ov-panel">
          <div className="ov-panel-head">
            <span className="ov-panel-title">AI model status</span>
            <Link to="/app/models" className="ov-panel-link">
              DETAILS
              <Icon name="arrowRight" />
            </Link>
          </div>

          <div className="ms-body">
            {modelEntries.length === 0 && (
              <span className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>
                QUERYING /API/V1/MODELS…
              </span>
            )}

            {modelEntries.map(([name, entry]) => (
              <div key={name} className="ms-row">
                <div>
                  <div className="ms-name" style={{ textTransform: 'capitalize' }}>
                    {name} model
                  </div>
                  <div className="ms-algo">
                    {entry.available ? entry.metadata.algorithm : 'not trained'}
                  </div>
                </div>
                <span className={`chip ${entry.available ? 'chip-lime' : ''}`}>
                  <span className={`dot ${entry.available ? 'dot-live' : 'dot-off'}`} />
                  {entry.available ? 'READY' : 'OFFLINE'}
                </span>
              </div>
            ))}

            {health && (
              <div className="ms-row">
                <div>
                  <div className="ms-name">Database</div>
                  <div className="ms-algo">{health.database}</div>
                </div>
                <span className="chip">
                  <span className="dot dot-live" />
                  {health.status.toUpperCase()}
                </span>
              </div>
            )}

            <p className="ms-note">
              Detection history is stored locally as metadata only — full message
              text never leaves your browser unless you enable content storage on
              the backend.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
