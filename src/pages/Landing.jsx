import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BrandMark, Icon } from '../components/Icons'
import '../styles/landing.css'

function ShieldVisual() {
  return (
    <div className="hero-vis bg-precision-grid" aria-hidden="true">
      <div className="vis-top">
        <span>SIGNAL VERIFICATION</span>
        <span className="active">ACTIVE</span>
      </div>
      <div className="vis-svg-wrap">
        <svg viewBox="0 0 240 240" fill="none">
          <circle cx="120" cy="120" r="106" stroke="#262B36" strokeWidth="1" strokeDasharray="3 5" />
          <circle cx="120" cy="120" r="82" stroke="#363C49" strokeWidth="1" />
          <circle cx="48" cy="72" r="3" fill="#F07878" />
          <line x1="51" y1="74" x2="86" y2="96" stroke="#F07878" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="2 3" />
          <circle cx="192" cy="162" r="3" fill="#E9B86E" />
          <line x1="189" y1="160" x2="154" y2="140" stroke="#E9B86E" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="2 3" />
          <circle cx="188" cy="68" r="2.5" fill="#C8F169" />
          <path d="M120 34L62 60V116C62 157 86 190 120 202C154 190 178 157 178 116V60L120 34Z" fill="#161920" stroke="#E9E8E2" strokeWidth="1.5" />
          <path d="M120 52L76 72V116C76 148 94 174 120 184C146 174 164 148 164 116V72L120 52Z" stroke="#C8F169" strokeOpacity="0.55" strokeWidth="1.25" />
          <line x1="120" y1="84" x2="120" y2="152" stroke="#363C49" strokeWidth="1" />
          <line x1="86" y1="118" x2="154" y2="118" stroke="#363C49" strokeWidth="1" />
          <circle cx="120" cy="118" r="4" fill="#C8F169" />
          <g className="animate-scan-sweep-hero">
            <line x1="52" y1="118" x2="188" y2="118" stroke="#C8F169" strokeWidth="1.75" />
            <circle cx="52" cy="118" r="2" fill="#C8F169" />
            <circle cx="188" cy="118" r="2" fill="#C8F169" />
          </g>
        </svg>
      </div>
      <div className="vis-stats">
        <div><span className="vis-stat-label">TOKENS</span><span className="vis-stat-val">TF-IDF</span></div>
        <div><span className="vis-stat-label">CHANNELS</span><span className="vis-stat-val">EMAIL / SMS</span></div>
        <div style={{textAlign:'right'}}><span className="vis-stat-label">SIGNALS</span><span className="vis-stat-val danger">URL + PHRASE</span></div>
      </div>
    </div>
  )
}

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <div className="landing">
      <header className="l-header">
        <div className="l-header-inner">
          <a href="#top" className="l-brand">
            <BrandMark />
            <span className="l-brand-name">PhishGuard</span>
          </a>
          <nav className="l-nav" aria-label="Main navigation">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#technology">Technology</a>
            <Link to="/app/project">About</Link>
          </nav>
          <div className="l-header-actions">
            <Link to="/app" className="l-signin">Sign In</Link>
            <Link to="/app/scanner" className="btn btn-primary">Get Started</Link>
            <button type="button" className="l-mobile-toggle" aria-label="Toggle navigation" onClick={() => setMenuOpen(v => !v)}>
              <Icon name="menu" size={20} />
            </button>
          </div>
        </div>
        <div className={`l-mobile-menu ${menuOpen ? 'open' : ''}`}>
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How It Works</a>
          <a href="#technology" onClick={() => setMenuOpen(false)}>Technology</a>
          <Link to="/app/project" onClick={() => setMenuOpen(false)}>About</Link>
          <div className="l-mobile-row">
            <Link to="/app" className="l-signin">Sign In</Link>
            <Link to="/app/scanner" className="btn btn-primary btn-sm">Get Started</Link>
          </div>
        </div>
      </header>

      <main id="top" className="l-main">
        <section>
          <div className="l-wrap py-hero">
            <div className="hero-grid">
              <div className="hero-copy">
                <div className="eyebrow"><span className="eyebrow-dot" aria-hidden="true"></span>AI-POWERED MESSAGE SECURITY</div>
                <h1 className="hero-h1">DON'T TRUST. VERIFY.</h1>
                <p className="hero-p">Identify phishing emails and scam messages before they put your information at risk.</p>
                <div className="hero-actions">
                  <Link to="/app/scanner" className="btn btn-primary"><Icon name="radar" size={18} />Analyze a Message</Link>
                  <a href="#how-it-works" className="btn btn-secondary">Explore How It Works <Icon name="arrow_downward" size={18} /></a>
                </div>
              </div>
              <ShieldVisual />
            </div>
          </div>
        </section>

        <section className="preview-band">
          <div className="l-wrap">
            <div className="preview-head">
              <div className="preview-head-row">
                <div>
                  <span className="section-kicker">INTERFACE PREVIEW</span>
                  <h2 className="section-h2">Precision inspection, built in.</h2>
                </div>
                <Link to="/app/scanner" className="link-arrow">Launch full /app scanner →</Link>
              </div>
            </div>
            <div className="preview-frame">
              <div className="preview-frame-bar">
                <div className="frame-dots">
                  <span className="frame-dot" /><span className="frame-dot" /><span className="frame-dot" />
                  <span className="frame-url">phishguard.app/scanner</span>
                </div>
                <span className="frame-label">ILLUSTRATIVE EXAMPLE</span>
              </div>
              <div className="preview-split">
                <div className="preview-left">
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:16}}>
                    <div className="mode-pills"><span className="mode-pill active">Email</span><span className="mode-pill">SMS</span></div>
                    <span className="mini-note">248 chars</span>
                  </div>
                  <div className="preview-snippet">
                    <div className="snippet-meta">From: alert@<mark className="mark-bad">payro11-portal-verify.com</mark></div>
                    <p>Our automated system detected an unverified change. To prevent <mark className="mark-bad">immediate account suspension</mark>, please <mark className="mark-bad">verify your credentials</mark> <mark className="mark-bad">within 24 hours</mark>.</p>
                  </div>
                  <div className="preview-left-foot">
                    <span className="mini-note">Channel: Email · TF-IDF</span>
                    <Link to="/app/scanner" className="btn btn-primary btn-sm"><Icon name="radar" size={16} />Analyze Message</Link>
                  </div>
                </div>
                <div className="preview-right">
                  <div className="verdict-mini">
                    <div>
                      <span className="verdict-mini-label">CLASSIFICATION</span>
                      <span className="verdict-mini-title">Phishing Detected</span>
                    </div>
                    <span className="verdict-mini-score">HIGH RISK</span>
                  </div>
                  <div className="mini-indicators">
                    <span className="mini-indicators-head">FLAGGED INDICATORS</span>
                    <div className="mini-ind-row"><span className="mini-ind-name">Urgency coercion</span><span className="mini-ind-val">"within 24 hours"</span></div>
                    <div className="mini-ind-row"><span className="mini-ind-name">Credential request</span><span className="mini-ind-val">"verify your credentials"</span></div>
                    <div className="mini-ind-row"><span className="mini-ind-name">Lookalike domain</span><span className="mini-ind-val" style={{color:'var(--warning)'}}>payro11-portal-verify.com</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="l-wrap">
            <div className="problem-grid">
              <div className="problem-copy">
                <span className="section-kicker" style={{color:'var(--danger)'}}>THE THREAT LANDSCAPE</span>
                <h2 className="section-h2">One message can be enough.</h2>
                <p className="body-md text-secondary" style={{maxWidth:'52ch'}}>Modern social engineering rarely relies on broken grammar. Attackers mirror trusted institutions, spoof domains by a single character, and manufacture urgency to bypass human skepticism.</p>
              </div>
              <div className="problem-list">
                <div className="problem-row"><div><h3>Fake banking emails</h3><p>Fraudulent wire alerts and fabricated account-freeze notices designed to harvest login credentials.</p></div><span className="problem-tag">EMAIL</span></div>
                <div className="problem-row"><div><h3>Fraudulent job offers</h3><p>Unsolicited recruitment messages requesting identity documents, upfront fees, or remote onboarding links.</p></div><span className="problem-tag warn">EMAIL / SMS</span></div>
                <div className="problem-row"><div><h3>Account verification scams</h3><p>Impersonated security prompts urging immediate password resets or multi-factor re-authentication.</p></div><span className="problem-tag">CREDENTIAL</span></div>
                <div className="problem-row"><div><h3>Suspicious SMS links</h3><p>Shortened delivery-fee and toll-payment URLs targeting mobile browsers with minimal address-bar visibility.</p></div><span className="problem-tag">SMISHING</span></div>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="how-band">
          <div className="l-wrap">
            <span className="section-kicker">DETECTION PIPELINE</span>
            <h2 className="section-h2">Intelligence behind every scan.</h2>
            <div className="steps-grid">
              <div className="step-card"><span className="step-num">01</span><h3>Message Input</h3><p>Select Email or SMS mode and submit raw text with optional sender metadata.</p></div>
              <div className="step-card"><span className="step-num">02</span><h3>Text Preprocessing</h3><p>Normalize casing, strip markup noise, and isolate embedded URLs and tokens.</p></div>
              <div className="step-card"><span className="step-num">03</span><h3>TF-IDF Feature Extraction</h3><p>Weight informative unigrams and bigrams against trained vocabulary distributions.</p></div>
              <div className="step-card"><span className="step-num">04</span><h3>ML Classification</h3><p>Score the feature vector with channel-specific supervised classifiers.</p></div>
              <div className="step-card accent"><span className="step-num">05</span><h3>Risk Analysis</h3><p>Surface verdict, confidence level, flagged phrases, and URL indicators.</p></div>
            </div>
          </div>
        </section>

        <section id="features">
          <div className="l-wrap">
            <span className="section-kicker">CAPABILITIES</span>
            <h2 className="section-h2">Engineered for clarity under pressure.</h2>
            <div className="features-grid">
              <div className="feature-cell">
                <Icon name="mail" size={28} className="feature-icon" />
                <h3>Email Phishing Detection</h3>
                <p>Inspects long-form email bodies, subject lines, and sender patterns to catch credential harvesting and business email compromise.</p>
              </div>
              <div className="feature-cell">
                <Icon name="sms" size={28} className="feature-icon" />
                <h3>SMS Scam Detection</h3>
                <p>Tuned specifically for short-form mobile smishing, delivery lures, and high-urgency financial text alerts.</p>
              </div>
              <div className="feature-cell">
                <Icon name="schedule" size={28} className="feature-icon" />
                <h3>Explainable AI Analysis</h3>
                <p>Never a black-box score. Every verdict pairs confidence levels with highlighted phrases and plain-spoken rationale.</p>
              </div>
              <div className="feature-cell">
                <Icon name="link" size={28} className="feature-icon" />
                <h3>Suspicious Indicator Detection</h3>
                <p>Flags lookalike homoglyph domains, unencrypted HTTP links, and coercive time-pressure patterns automatically.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="technology" className="how-band">
          <div className="l-wrap">
            <div className="ml-grid">
              <div className="ml-copy">
                <span className="section-kicker">MACHINE LEARNING</span>
                <h2 className="section-h2">Built on actual machine learning.</h2>
                <p className="body-md text-secondary">PhishGuard combines classical NLP preprocessing and TF-IDF feature extraction with three proven supervised classifiers—evaluated systematically across Accuracy, Precision, Recall, and F1-score.</p>
                <Link to="/app/model" className="link-arrow" style={{paddingTop:8}}>View Model Intelligence benchmarks →</Link>
              </div>
              <div className="ml-panel">
                <div className="ml-panel-head"><span>CLASSIFIER ARCHITECTURE COMPARISON</span><span className="mono">TF-IDF PIPELINE</span></div>
                <div className="ml-rows">
                  <div className="ml-row"><div><h3>Multinomial Naive Bayes</h3><p>Probabilistic baseline over word-frequency distributions.</p></div><span className="ml-badge">BASELINE</span></div>
                  <div className="ml-row"><div><h3>Logistic Regression</h3><p>Calibrated linear probabilities ideal for short SMS payloads.</p></div><span className="ml-badge primary">SMS PIPELINE</span></div>
                  <div className="ml-row"><div><h3>Linear SVM</h3><p>Maximum-margin hyperplane tuned for high-dimensional email text.</p></div><span className="ml-badge primary">EMAIL PIPELINE</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <div className="l-wrap">
            <div className="cta-panel bg-precision-grid">
              <div>
                <h2>Think before you click. Check before you trust.</h2>
                <p>Analyze suspicious messages with PhishGuard.</p>
              </div>
              <Link to="/app/scanner" className="btn btn-primary">Start Analyzing <Icon name="arrow_forward" size={18} /></Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="l-footer">
        <div className="l-footer-inner">
          <div className="footer-brand">
            <div className="footer-brand-row"><BrandMark /><span className="footer-brand-name">PhishGuard</span></div>
            <p className="footer-desc">AI-powered phishing email and scam message detection built with interpretable NLP and machine learning.</p>
          </div>
          <div className="footer-col">
            <span className="footer-col-title">Navigation</span>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <Link to="/app/project">About Project</Link>
            <a href="#technology">Technology Stack</a>
          </div>
          <div className="footer-col">
            <span className="footer-col-title">Team Members</span>
            <span className="person">Muhammad Abdullah Noor</span>
            <span className="person">Mehrab Fiaz</span>
            <Link to="/app" className="footer-link-primary">Open /app Command Center →</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
