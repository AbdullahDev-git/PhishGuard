import { useState } from 'react'
import Icon from '../components/Icons'
import { api } from '../lib/api'
import { useAsync, timeAgo } from '../lib/hooks'
import { getPreview } from '../lib/store'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'email', label: 'Email' },
  { key: 'sms', label: 'SMS' },
  { key: 'threat', label: 'Threats' },
]

function riskPill(level) {
  return (
    <span
      className={`pill ${
        level === 'High' ? 'pill-high' : level === 'Medium' ? 'pill-medium' : 'pill-low'
      }`}
    >
      {level}
    </span>
  )
}

export default function History() {
  const [filter, setFilter] = useState('all')
  const { data, loading, error, setData } = useAsync(
    () => api.history(100, 0),
    [],
  )

  const items = (data?.items || []).filter((item) => {
    if (filter === 'all') return true
    if (filter === 'threat') return item.risk_level === 'High'
    return item.message_type === filter
  })

  async function remove(id) {
    try {
      await api.deleteHistory(id)
      setData((prev) =>
        prev ? { ...prev, items: prev.items.filter((i) => i.prediction_id !== id) } : prev,
      )
    } catch {
      /* ignore — row stays if delete fails */
    }
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Investigation Log</span>
          <h1 className="page-title">Detection History</h1>
          <p className="page-sub">
            Every scan PhishGuard has recorded, newest first. Message previews
            are read from this browser only.
          </p>
        </div>
        <div className="page-meta">
          {data ? `${data.total} TOTAL RECORDS` : 'LOADING…'}
          <br />
          METADATA STORED LOCALLY
          <br />
          CONTENT STORED: {data && data.items[0] ? String(data.items[0].content_stored).toUpperCase() : '—'}
        </div>
      </header>

      <div className="hist-toolbar">
        <div className="hist-filter">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className={filter === f.key ? 'on' : ''}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <span className="hist-count">
          SHOWING {items.length} OF {data ? data.total : 0}
        </span>
      </div>

      <div className="hist-table-wrap">
        {loading && (
          <div className="empty">
            <span className="empty-icon">
              <Icon name="history" />
            </span>
            <h4>Loading detection log…</h4>
          </div>
        )}

        {error && (
          <div className="empty">
            <span className="empty-icon" style={{ color: 'var(--danger)', background: 'var(--danger-dim)' }}>
              <Icon name="alert" />
            </span>
            <h4>Backend unreachable</h4>
            <p>{error.message}</p>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="empty">
            <span className="empty-icon">
              <Icon name="crosshair" />
            </span>
            <h4>
              {filter === 'all' ? 'No scans recorded yet' : 'No entries match this filter'}
            </h4>
            <p>
              {filter === 'all'
                ? 'Analyze a message in the Scanner and every result will be logged here with its confidence, risk level and indicators.'
                : 'Try a different filter to see more of the log.'}
            </p>
            <button type="button" className="btn btn-lime btn-sm" onClick={() => setFilter('all')}>
              {filter === 'all' ? 'Open Scanner' : 'Clear filter'}
            </button>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <table className="data-table">
            <thead>
              <tr>
                <th>Message preview</th>
                <th>Type</th>
                <th>Classification</th>
                <th>Confidence</th>
                <th>Risk</th>
                <th>Time</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const preview =
                  item.message_content ||
                  getPreview(item.prediction_id) ||
                  `${item.indicator_count} indicator${item.indicator_count === 1 ? '' : 's'} recorded — text not stored`
                return (
                  <tr key={item.prediction_id}>
                    <td>
                      <div className="hist-preview" title={preview}>
                        {preview}
                      </div>
                    </td>
                    <td>
                      <span className="hist-type">{item.message_type.toUpperCase()}</span>
                    </td>
                    <td>{item.predicted_label}</td>
                    <td>
                      <span className="hist-conf">
                        {Math.round(item.confidence * 100)}%
                      </span>
                    </td>
                    <td>{riskPill(item.risk_level)}</td>
                    <td>
                      <span className="hist-time" title={item.created_at}>
                        {timeAgo(item.created_at)}
                      </span>
                    </td>
                    <td className="hist-cell-actions">
                      <button
                        type="button"
                        className="hist-del"
                        title="Delete record"
                        onClick={() => remove(item.prediction_id)}
                      >
                        <Icon name="trash" />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
