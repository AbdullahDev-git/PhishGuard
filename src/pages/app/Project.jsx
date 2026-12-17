import { Icon } from '../../components/Icons'

export default function Project() {
  return (
    <div>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <div className="page-eyebrow">
              <span className="eyebrow-primary">SYSTEM INFORMATION</span>
              <span className="slash">/</span>
              <span className="eyebrow-muted">ABOUT PHISHGUARD</span>
            </div>
            <h1 className="page-h1">Project Information</h1>
            <p className="page-lead">PhishGuard is an AI-powered security tool for detecting phishing emails and scam messages using interpretable NLP and supervised machine learning.</p>
          </div>
        </div>
      </header>

      <section className="section-block project-grid">
        <div className="project-main">
          <div className="panel-box panel-pad">
            <span className="kpi-label">WHY PHISHGUARD</span>
            <p className="body-md text-secondary" style={{marginTop:12, maxWidth:'72ch'}}>
              Phishing remains one of the most effective attack vectors because it targets human trust rather than software vulnerabilities. PhishGuard helps users inspect suspicious messages before they click—providing a clear verdict, visible indicators, and plain-language rationale so the decision is understandable.
            </p>
          </div>

          <div className="panel-box panel-pad" style={{marginTop:24}}>
            <span className="kpi-label">SYSTEM ARCHITECTURE</span>
            <div className="arch-flow">
              {[
                { icon: 'input', title: 'Message Input', desc: 'Email / SMS text' },
                { icon: 'text_fields', title: 'Preprocessing', desc: 'Normalize & clean' },
                { icon: 'grid_view', title: 'TF-IDF Features', desc: 'Vectorize tokens' },
                { icon: 'neurology', title: 'ML Classifier', desc: 'SVM / LR / NB' },
                { icon: 'verified_user', title: 'Verdict & Rationale', desc: 'Explainable output' },
              ].map((s, i, arr) => (
                <div className="arch-step-wrap" key={s.title}>
                  <div className="arch-step">
                    <div className="arch-icon"><Icon name={s.icon} size={20} /></div>
                    <p className="arch-title">{s.title}</p>
                    <p className="arch-desc">{s.desc}</p>
                  </div>
                  {i < arr.length - 1 && <div className="arch-arrow"><Icon name="arrow_forward" size={16} /></div>}
                </div>
              ))}
            </div>
          </div>

          <div className="panel-box panel-pad" style={{marginTop:24}}>
            <span className="kpi-label">KEY CAPABILITIES</span>
            <div className="cap-list">
              <div className="cap-item"><Icon name="mail" size={18} className="text-primary" /><div><p className="label-md" style={{color:'var(--on-surface)'}}>Email & SMS analysis</p><p className="body-sm text-secondary">Channel-aware scanning for long-form emails and short-form smishing texts.</p></div></div>
              <div className="cap-item"><Icon name="psychology" size={18} className="text-primary" /><div><p className="label-md" style={{color:'var(--on-surface)'}}>Explainable indicators</p><p className="body-sm text-secondary">Highlights suspicious phrases, links, and sender patterns behind each verdict.</p></div></div>
              <div className="cap-item"><Icon name="speed" size={18} className="text-primary" /><div><p className="label-md" style={{color:'var(--on-surface)'}}>Fast local inference</p><p className="body-sm text-secondary">Lightweight TF-IDF + classical ML pipeline designed for low-latency scoring.</p></div></div>
              <div className="cap-item"><Icon name="science" size={18} className="text-primary" /><div><p className="label-md" style={{color:'var(--on-surface)'}}>Transparent evaluation</p><p className="body-sm text-secondary">Model comparison across Accuracy, Precision, Recall, and F1-score.</p></div></div>
            </div>
          </div>
        </div>

        <div className="project-side">
          <div className="panel-box panel-pad">
            <span className="kpi-label">TECHNOLOGY STACK</span>
            <div className="stack-list">
              <div className="stack-row"><span className="stack-key">Frontend</span><span className="stack-val">React + Vite</span></div>
              <div className="stack-row"><span className="stack-key">Styling</span><span className="stack-val">Custom CSS (design tokens)</span></div>
              <div className="stack-row"><span className="stack-key">ML / NLP</span><span className="stack-val">Python, scikit-learn, TF-IDF</span></div>
              <div className="stack-row"><span className="stack-key">Models</span><span className="stack-val">Linear SVM, Logistic Regression, Naive Bayes</span></div>
              <div className="stack-row"><span className="stack-key">Backend (planned)</span><span className="stack-val">Python API for model inference</span></div>
            </div>
            <p className="body-sm text-secondary" style={{marginTop:12}}>Stack shown for product context; this repo currently contains the frontend UI.</p>
          </div>

          <div className="panel-box panel-pad" style={{marginTop:24}}>
            <span className="kpi-label">PROJECT TEAM</span>
            <div className="team-list">
              <div className="team-person">
                <div className="team-avatar">MA</div>
                <div><p className="team-name">Muhammad Abdullah Noor</p><p className="team-role">BS Software Engineering · 4th Semester</p></div>
              </div>
              <div className="team-person">
                <div className="team-avatar">MF</div>
                <div><p className="team-name">Mehrab Fiaz</p><p className="team-role">BS Software Engineering · 4th Semester</p></div>
              </div>
            </div>
          </div>

          <div className="panel-box panel-pad" style={{marginTop:24}}>
            <span className="kpi-label">PROJECT STATUS</span>
            <div className="status-list">
              <div className="status-row"><span className="status-dot done"></span><span>Frontend UI</span><span className="status-val">In progress</span></div>
              <div className="status-row"><span className="status-dot done"></span><span>ML model training</span><span className="status-val">Complete (offline)</span></div>
              <div className="status-row"><span className="status-dot pending"></span><span>Backend integration</span><span className="status-val">Planned</span></div>
              <div className="status-row"><span className="status-dot pending"></span><span>Live inference</span><span className="status-val">Planned</span></div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
