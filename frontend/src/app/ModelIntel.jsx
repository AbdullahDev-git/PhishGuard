import Icon from '../components/Icons'
import { api } from '../lib/api'
import { useAsync } from '../lib/hooks'

const ALGO_ORDER = ['MultinomialNB', 'LogisticRegression', 'LinearSVC']

const ALGO_DESC = {
  MultinomialNB: 'Probabilistic baseline over term frequencies',
  LogisticRegression: 'Linear model with balanced class weights',
  LinearSVC: 'Maximum-margin separation on sparse text',
}

function pct(v, digits = 2) {
  return v == null ? '—' : `${(v * 100).toFixed(digits)}%`
}

function ConfusionMatrix({ metrics, labels, positiveLabel }) {
  const m = metrics.confusion_matrix
  const pos = labels.indexOf(positiveLabel)
  const neg = pos === 0 ? 1 : 0

  // matrix[actual][predicted]
  const tp = m[pos][pos]
  const fn = m[pos][neg]
  const fp = m[neg][pos]
  const tn = m[neg][neg]

  const posName = (positiveLabel || 'POS').toUpperCase()
  const negName = (labels[neg] || 'NEG').toUpperCase()

  return (
    <div>
      <div className="mi-chart-title">CONFUSION MATRIX · BEST MODEL</div>
      <div className="mi-matrix">
        <div className="mi-cell tn">
          <div className="mi-cell-num">{tn}</div>
          <div className="mi-cell-lab">
            TRUE
            <br />
            {negName}
          </div>
        </div>
        <div className="mi-cell err">
          <div className="mi-cell-num">{fp}</div>
          <div className="mi-cell-lab">
            FALSE
            <br />
            {posName}
          </div>
        </div>
        <div className="mi-cell err">
          <div className="mi-cell-num">{fn}</div>
          <div className="mi-cell-lab">
            MISSED
            <br />
            {posName}
          </div>
        </div>
        <div className="mi-cell tp">
          <div className="mi-cell-num">{tp}</div>
          <div className="mi-cell-lab">
            TRUE
            <br />
            {posName}
          </div>
        </div>
      </div>
      <div className="mi-axis">
        <span>PREDICTED →</span>
        <span>{tn + fp + fn + tp} TEST SAMPLES</span>
      </div>
    </div>
  )
}

function ModalitySection({ name, entry }) {
  const md = entry.metadata
  const candidates = md.all_candidate_metrics
  const bestName = md.algorithm
  const best = md.best_model_metrics
  const labels = md.labels

  const rows = ALGO_ORDER.filter((a) => candidates[a])
  const f1Max = Math.max(...rows.map((a) => candidates[a].f1_positive), 0.0001)

  const dist = md.class_distribution || {}
  const distTotal = Object.values(dist).reduce((a, b) => a + b, 0)

  return (
    <section className="mi-modality">
      <header className="mi-mod-head">
        <div className="mi-mod-title">
          <span className="mi-mod-icon">
            <Icon name={name === 'email' ? 'mail' : 'message'} />
          </span>
          <h3 style={{ textTransform: 'capitalize' }}>{name} model</h3>
          <span className="chip chip-lime">{bestName}</span>
        </div>
        <div className="mi-mod-meta">
          SELECTED BY <b>{md.selection_metric}</b>
          <br />
          TRAINED {md.trained_at.slice(0, 10)} · SEED {md.random_seed}
        </div>
      </header>

      <div className="mi-mod-body">
        {/* Candidate comparison table */}
        <div>
          <div className="mi-chart-title">ALGORITHM COMPARISON · HELD-OUT TEST SET</div>
          <table className="mi-table">
            <thead>
              <tr>
                <th>Algorithm</th>
                <th>Accuracy</th>
                <th>Precision (+)</th>
                <th>Recall (+)</th>
                <th>F1 (+)</th>
                <th>ROC AUC</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const m = candidates[a]
                const isBest = a === bestName
                return (
                  <tr key={a} className={isBest ? 'is-best' : ''}>
                    <td>
                      {a}
                      {isBest && <span className="mi-best-tag">DEPLOYED</span>}
                      <div
                        className="mono"
                        style={{ fontSize: 10, color: 'var(--muted-dim)', fontWeight: 400, marginTop: 4 }}
                      >
                        {ALGO_DESC[a]}
                      </div>
                    </td>
                    <td>{pct(m.accuracy)}</td>
                    <td>{pct(m.precision_positive)}</td>
                    <td>{pct(m.recall_positive)}</td>
                    <td>{pct(m.f1_positive)}</td>
                    <td>{pct(m.roc_auc)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Custom chart + matrix */}
        <div className="mi-charts">
          <div>
            <div className="mi-chart-title">
              POSITIVE-CLASS F1 BY ALGORITHM ({md.positive_label.toUpperCase()})
            </div>
            <div className="mi-hbars">
              {rows.map((a) => {
                const m = candidates[a]
                const isBest = a === bestName
                return (
                  <div key={a} className={`mi-hbar ${isBest ? 'is-best' : ''}`}>
                    <span className="mi-hbar-name">{a}</span>
                    <span className="mi-hbar-track">
                      <i style={{ width: `${(m.f1_positive / f1Max) * 100}%` }} />
                    </span>
                    <span className="mi-hbar-val">{m.f1_positive.toFixed(4)}</span>
                  </div>
                )
              })}
            </div>
            <div
              className="mono"
              style={{ fontSize: 9, letterSpacing: '0.14em', color: 'var(--muted-dim)', marginTop: 16 }}
            >
              BARS SCALED TO THE BEST SCORE · VALUES READ FROM models/metadata/*.json
            </div>
          </div>

          <ConfusionMatrix
            metrics={best}
            labels={labels}
            positiveLabel={md.positive_label}
          />
        </div>

        {/* Dataset statistics */}
        <div>
          <div className="mi-chart-title">DATASET STATISTICS</div>
          <div className="mi-stats">
            <div className="mi-stat">
              <div className="mi-stat-lab">RECORDS</div>
              <div className="mi-stat-val">{md.dataset_records.toLocaleString()}</div>
            </div>
            <div className="mi-stat">
              <div className="mi-stat-lab">TRAIN / TEST</div>
              <div className="mi-stat-val">
                {md.train_records.toLocaleString()} / {md.test_records.toLocaleString()}
              </div>
            </div>
            <div className="mi-stat">
              <div className="mi-stat-lab">TF-IDF FEATURES</div>
              <div className="mi-stat-val">{md.tfidf_features.toLocaleString()}</div>
            </div>
            <div className="mi-stat">
              <div className="mi-stat-lab">CLASS SPLIT</div>
              <div className="mi-stat-val" style={{ fontSize: 14 }}>
                {Object.entries(dist)
                  .map(([k, v]) => `${k} ${Math.round((v / distTotal) * 100)}%`)
                  .join(' · ')}
              </div>
            </div>
          </div>
        </div>

        <p className="mi-limit">{md.limitation_note}</p>
      </div>
    </section>
  )
}

export default function ModelIntel() {
  const { data, loading, error } = useAsync(() => api.models(), [])

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Academic AI Implementation</span>
          <h1 className="page-title">Model Intelligence</h1>
          <p className="page-sub">
            Three scikit-learn classifiers trained and compared per message type.
            Every number below is read from the training run&rsquo;s metadata
            files — measured, not estimated.
          </p>
        </div>
        <div className="page-meta">
          SELECTION METRIC · F1 (+)
          <br />
          SPLIT · STRATIFIED 80/20
          <br />
          SEED · 42
        </div>
      </header>

      <div className="mi-note">
        <Icon name="info" />
        <span>
          These are real evaluation results produced by{' '}
          <span className="mono">ml/train_email.py</span> and{' '}
          <span className="mono">ml/train_sms.py</span> on a stratified held-out
          test set. They describe agreement with the source datasets&rsquo;
          annotations — not live threat-feed performance.
        </span>
      </div>

      {loading && (
        <div className="mi-state">
          <span className="mono" style={{ letterSpacing: '0.16em', fontSize: 11 }}>
            LOADING TRAINING METADATA…
          </span>
        </div>
      )}

      {error && (
        <div className="mi-state">
          <span className="empty-icon" style={{ color: 'var(--danger)', background: 'var(--danger-dim)' }}>
            <Icon name="terminal" />
          </span>
          <p style={{ maxWidth: '48ch', fontSize: 14 }}>
            Model metrics are served by the local backend. Start it to view the
            measured evaluation results:
          </p>
          <code>python -m uvicorn main:app --reload</code>
        </div>
      )}

      {data && (
        <>
          {['email', 'sms'].map((name) => {
            const entry = data.models[name]
            if (!entry.available) {
              return (
                <div key={name} className="mi-state">
                  <span className="empty-icon">
                    <Icon name="cpu" />
                  </span>
                  <p style={{ fontSize: 14 }}>
                    The {name} model has not been trained yet.
                  </p>
                  <code>{entry.error}</code>
                </div>
              )
            }
            return <ModalitySection key={name} name={name} entry={entry} />
          })}

          <p
            className="mono"
            style={{ fontSize: 9.5, letterSpacing: '0.14em', color: 'var(--muted-dim)', lineHeight: 1.9 }}
          >
            SOURCE OF TRUTH: backend/models/metadata/*.json — WRITTEN BY THE
            TRAINING SCRIPTS AND SERVED UNMODIFIED THROUGH GET /API/V1/MODELS.
          </p>
        </>
      )}
    </div>
  )
}
