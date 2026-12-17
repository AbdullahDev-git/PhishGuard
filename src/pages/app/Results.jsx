import { useLocation } from 'react-router-dom'
import { ResultCard, ResultDetails } from '../../components/ResultCard'
import { DEFAULT_RESULT } from '../../data/mockScans'

export default function Results() {
  const location = useLocation()
  const result = location.state?.result || DEFAULT_RESULT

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
            <span className="eyebrow-muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="live-dot" aria-hidden="true"></span>Analysis Complete
            </span>
            <span className="mono-sm text-secondary">Analyzed: {result.analyzedAt}</span>
          </div>
        </div>
      </header>

      <section className="section-block">
        <ResultCard result={result} />
      </section>

      <ResultDetails result={result} />
    </div>
  )
}
