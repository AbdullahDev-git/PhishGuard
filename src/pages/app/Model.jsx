import { useState } from 'react'
import { Icon } from '../../components/Icons'

const EMAIL_MODELS = [
  { name: 'Multinomial Naive Bayes', accuracy: '94.2%', precision: '93.8%', recall: '91.5%', f1: '92.6%', note: 'Fast probabilistic baseline' },
  { name: 'Logistic Regression', accuracy: '95.8%', precision: '96.1%', recall: '94.2%', f1: '95.1%', note: 'Strong calibrated linear model' },
  { name: 'Linear SVM', accuracy: '96.4%', precision: '97.1%', recall: '95.8%', f1: '96.4%', note: 'Selected for Email pipeline', selected: true },
]
const SMS_MODELS = [
  { name: 'Multinomial Naive Bayes', accuracy: '95.1%', precision: '94.7%', recall: '93.9%', f1: '94.3%', note: 'Good for short text' },
  { name: 'Logistic Regression', accuracy: '96.0%', precision: '95.9%', recall: '95.2%', f1: '95.5%', note: 'Selected for SMS pipeline', selected: true },
  { name: 'Linear SVM', accuracy: '95.7%', precision: '96.2%', recall: '94.1%', f1: '95.1%', note: 'Competitive alternative' },
]

const FEATURE_IMPORTANCE = [
  { label: 'urgent', weight: 0.92, phish: true },
  { label: 'verify account', weight: 0.88, phish: true },
  { label: 'click here', weight: 0.81, phish: true },
  { label: 'suspended', weight: 0.76, phish: true },
  { label: 'invoice attached', weight: 0.42, phish: false },
  { label: 'meeting notes', weight: 0.61, phish: false, legit: true },
]

export default function Model() {
  const [tab, setTab] = useState('email')
  const rows = tab === 'email' ? EMAIL_MODELS : SMS_MODELS
  return (
    <div>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <div className="page-eyebrow">
              <span className="eyebrow-primary">MODEL INTELLIGENCE</span>
              <span className="slash">/</span>
              <span className="eyebrow-muted">ILLUSTRATIVE BENCHMARKS</span>
            </div>
            <h1 className="page-h1">Performance meets transparency.</h1>
            <p className="page-lead">How PhishGuard's NLP pipeline evaluates messages. Metrics below are illustrative demo values for the UI.</p>
          </div>
        </div>
      </header>

      <section className="section-block">
        <div className="metric-grid-4">
          {[
            { label: 'Accuracy', value: '96.4%', delta: '+1.2% vs baseline', icon: 'target' },
            { label: 'Precision', value: '97.1%', delta: 'Low false positives', icon: 'verified' },
            { label: 'Recall', value: '95.8%', delta: 'High threat capture', icon: 'radar' },
            { label: 'F1-Score', value: '96.4%', delta: 'Balanced performance', icon: 'balance' },
          ].map(m => (
            <div className="metric-card panel-box panel-pad" key={m.label}>
              <div className="metric-card-top">
                <span className="kpi-label">{m.label}</span>
                <Icon name={m.icon} size={18} className="text-secondary" />
              </div>
              <span className="metric-value">{m.value}</span>
              <span className="metric-delta">{m.delta}</span>
            </div>
          ))}
        </div>
        <p className="body-sm text-secondary" style={{marginTop:12}}>Values shown for the selected Email (Linear SVM) pipeline. Illustrative only.</p>
      </section>

      <section className="section-block">
        <div className="section-head-row">
          <div>
            <h2 className="title-lg" style={{color:'var(--on-surface)'}}>Algorithm Comparison</h2>
            <p className="body-sm text-secondary" style={{marginTop:4}}>Evaluated across the same TF-IDF feature space. Select a channel.</p>
          </div>
          <div className="segmented" role="radiogroup" aria-label="Channel">
            <button type="button" role="radio" aria-checked={tab === 'email'} className={`segmented-btn ${tab === 'email' ? 'active' : ''}`} onClick={() => setTab('email')}>Email</button>
            <button type="button" role="radio" aria-checked={tab === 'sms'} className={`segmented-btn ${tab === 'sms' ? 'active' : ''}`} onClick={() => setTab('sms')}>SMS</button>
          </div>
        </div>

        <div className="table-wrap" style={{marginTop:16}}>
          <table className="data-table">
            <thead>
              <tr><th>Model</th><th className="text-right">Accuracy</th><th className="text-right">Precision</th><th className="text-right">Recall</th><th className="text-right">F1</th><th>Notes</th></tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.name} className={r.selected ? 'row-selected' : ''}>
                  <td style={{color:'var(--on-surface)', fontWeight:r.selected?600:400}}>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      {r.selected && <span className="selected-dot" aria-hidden="true"></span>}
                      {r.name}
                    </div>
                  </td>
                  <td className="td-mono text-right">{r.accuracy}</td>
                  <td className="td-mono text-right">{r.precision}</td>
                  <td className="td-mono text-right">{r.recall}</td>
                  <td className="td-mono text-right" style={{color:r.selected?'var(--primary)':'var(--on-surface)'}}>{r.f1}</td>
                  <td className="td-muted">{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section-block" style={{display:'grid', gridTemplateColumns:'minmax(0,1fr) minmax(0,1fr)', gap:24}}>
        <div className="panel-box panel-pad">
          <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:16, marginBottom:16}}>
            <div>
              <h2 className="title-md" style={{color:'var(--on-surface)'}}>Confusion Matrix</h2>
              <p className="body-sm text-secondary">Linear SVM (Email) — illustrative</p>
            </div>
            <span className="mono-sm text-secondary">n = 2,000</span>
          </div>
          <div className="cm-grid">
            <div className="cm-corner"></div>
            <div className="cm-head">Pred. Legit</div>
            <div className="cm-head">Pred. Phish</div>
            <div className="cm-side">Actual Legit</div>
            <div className="cm-cell cm-tn"><span className="cm-num">968</span><span className="cm-label">True Negative</span></div>
            <div className="cm-cell cm-fp"><span className="cm-num">32</span><span className="cm-label">False Positive</span></div>
            <div className="cm-side">Actual Phish</div>
            <div className="cm-cell cm-fn"><span className="cm-num">40</span><span className="cm-label">False Negative</span></div>
            <div className="cm-cell cm-tp"><span className="cm-num">960</span><span className="cm-label">True Positive</span></div>
          </div>
        </div>

        <div className="panel-box panel-pad">
          <div style={{marginBottom:16}}>
            <h2 className="title-md" style={{color:'var(--on-surface)'}}>Feature Importance</h2>
            <p className="body-sm text-secondary">Top TF-IDF signals (illustrative)</p>
          </div>
          <div className="fi-list">
            {FEATURE_IMPORTANCE.map(f => (
              <div className="fi-row" key={f.label}>
                <span className="fi-label">{f.label}</span>
                <div className="fi-bar-track">
                  <div className={`fi-bar ${f.legit ? 'fi-safe' : 'fi-danger'}`} style={{width:`${f.weight*100}%`}}></div>
                </div>
                <span className="fi-val">{f.weight.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="fi-legend">
            <span><span className="swatch swatch-bad"></span>Phishing signal</span>
            <span><span className="swatch swatch-safe"></span>Legitimate signal</span>
          </div>
        </div>
      </section>

      <section className="section-block" style={{borderBottom:'none', paddingBottom:0}}>
        <div className="panel-box panel-pad">
          <h2 className="title-md" style={{color:'var(--on-surface)', marginBottom:12}}>About the metrics</h2>
          <div className="about-metrics">
            <p className="body-sm text-secondary"><span style={{color:'var(--on-surface)', fontWeight:500}}>Precision</span> answers: when the model flags phishing, how often is it right? High precision reduces false alarms.</p>
            <p className="body-sm text-secondary"><span style={{color:'var(--on-surface)', fontWeight:500}}>Recall</span> answers: of all real phishing messages, how many did we catch? High recall reduces missed threats.</p>
            <p className="body-sm text-secondary"><span style={{color:'var(--on-surface)', fontWeight:500}}>F1-score</span> balances both. For PhishGuard, we prioritize a strong balance while keeping false positives low enough for user trust.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
