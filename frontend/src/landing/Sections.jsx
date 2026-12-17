import { Link } from 'react-router-dom'
import Logo from '../components/Logo'
import Icon from '../components/Icons'
import Reveal from '../components/Reveal'
import { api } from '../lib/api'
import { useAsync } from '../lib/hooks'

/* ------------------------------------------------------------
   SECTION 4 — The Problem
   ------------------------------------------------------------ */

const THREATS = [
  {
    n: '01',
    title: 'Fake banking emails',
    desc: 'Messages impersonating your bank push you to “confirm” credentials on a look-alike domain.',
    sample: 'From: security@bank-verify-secure.com',
  },
  {
    n: '02',
    title: 'Fraudulent job offers',
    desc: 'Too-good-to-be-true roles that harvest personal documents or upfront payments.',
    sample: 'Re: You have been selected for a $4,000/week position',
  },
  {
    n: '03',
    title: 'Account verification scams',
    desc: 'Urgent suspension threats engineered to bypass your judgement in seconds.',
    sample: 'Your account will be suspended in 24 hours. Verify now.',
  },
  {
    n: '04',
    title: 'Suspicious SMS links',
    desc: 'Shortened URLs in texts leading to credential-harvesting pages.',
    sample: 'You have a new voicemail: bit.ly/x7k2 — listen now',
  },
]

export function Problem() {
  return (
    <section className="section problem-section">
      <div className="container problem-grid">
        <Reveal className="problem-head">
          <span className="eyebrow">The Threat</span>
          <h2 className="h-sec">
            One message
            <br />
            can be enough.
          </h2>
          <p className="lede">
            Modern phishing does not need malware, exploits or technical
            sophistication — just one convincing message and a moment of inattention.
          </p>
        </Reveal>

        <div className="problem-list">
          {THREATS.map((t, i) => (
            <Reveal key={t.n} delay={i * 70} className="problem-row">
              <span className="problem-n mono">{t.n}</span>
              <div className="problem-body">
                <h3>{t.title}</h3>
                <p>{t.desc}</p>
                <code className="problem-sample mono">{t.sample}</code>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------
   SECTION 5 — How It Works
   ------------------------------------------------------------ */

const STEPS = [
  { n: '01', title: 'Message Input', desc: 'Paste an email or SMS into the scanner — nothing is fetched or executed.' },
  { n: '02', title: 'Text Preprocessing', desc: 'Light normalization keeps URLs, punctuation and numbers intact as signals.' },
  { n: '03', title: 'TF-IDF Feature Extraction', desc: 'Word-level unigrams and bigrams are weighted into a numeric feature space.' },
  { n: '04', title: 'ML Classification', desc: 'A trained scikit-learn classifier scores the message against known patterns.' },
  { n: '05', title: 'Risk Analysis', desc: 'Confidence combines with rule-based signals into a clear risk level.' },
]

export function HowItWorks() {
  return (
    <section className="section how-section" id="how">
      <div className="container">
        <Reveal className="sec-head">
          <span className="eyebrow">Pipeline</span>
          <h2 className="h-sec">Intelligence behind every scan.</h2>
        </Reveal>

        <div className="how-track">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 80} className="how-step">
              <div className="how-n mono">{s.n}</div>
              <div className="how-node" />
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------
   SECTION 6 — Features
   ------------------------------------------------------------ */

export function Features() {
  return (
    <section className="section features-section" id="features">
      <div className="container">
        <Reveal className="sec-head sec-head-split">
          <div>
            <span className="eyebrow">Capabilities</span>
            <h2 className="h-sec">Built to inspect what machines miss.</h2>
          </div>
          <p className="lede">
            Four focused capabilities — no bloated feature matrix, just the
            analysis that matters when a message feels wrong.
          </p>
        </Reveal>

        <div className="features-bento">
          <Reveal className="feature-panel feature-lg">
            <span className="feature-icon">
              <Icon name="mail" size={22} />
            </span>
            <h3>Email Phishing Detection</h3>
            <p>
              Classifies full email bodies as safe or phishing using a model trained
              on 17,521 annotated messages — weighing urgency, credential requests
              and deceptive links.
            </p>
            <div className="feature-viz" aria-hidden="true">
              <div className="fv-row"><span>Safe Email</span><i style={{ width: '63%' }} /></div>
              <div className="fv-row fv-threat"><span>Phishing Email</span><i style={{ width: '37%' }} /></div>
              <span className="mono fv-label">TRAINING CLASS DISTRIBUTION</span>
            </div>
          </Reveal>

          <Reveal delay={90} className="feature-panel">
            <span className="feature-icon">
              <Icon name="message" size={22} />
            </span>
            <h3>SMS Scam Detection</h3>
            <p>
              Screens short messages for spam and scam patterns, with balanced
              weighting so the minority class is not drowned out.
            </p>
          </Reveal>

          <Reveal delay={140} className="feature-panel">
            <span className="feature-icon">
              <Icon name="layers" size={22} />
            </span>
            <h3>Explainable AI Analysis</h3>
            <p>
              Every verdict ships with its confidence, risk level and the exact
              phrases that raised suspicion — never a black box.
            </p>
          </Reveal>

          <Reveal delay={190} className="feature-panel feature-wide">
            <div>
              <span className="feature-icon">
                <Icon name="crosshair" size={22} />
              </span>
              <h3>Suspicious Indicator Detection</h3>
              <p>
                A transparent rule layer runs beside the model, flagging signals
                independently — indicators are evidence, never verdicts.
              </p>
            </div>
            <ul className="feature-chips">
              <li><Icon name="zap" size={12} /> Urgency</li>
              <li><Icon name="shield" size={12} /> Credential requests</li>
              <li><Icon name="link" size={12} /> Suspicious URLs</li>
              <li><Icon name="alert" size={12} /> Threatening language</li>
              <li><Icon name="zap" size={12} /> Prize claims</li>
              <li><Icon name="info" size={12} /> Verification demands</li>
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------
   SECTION 7 — Machine Learning (measured results from backend)
   ------------------------------------------------------------ */

function ModelBars({ label, entry }) {
  const md = entry.metadata
  const candidates = md.all_candidate_metrics
  const best = md.algorithm

  return (
    <div className="ml-model">
      <div className="ml-model-head">
        <h4>{label}</h4>
        <span className="chip chip-lime">{best}</span>
      </div>
      <div className="ml-bars">
        {Object.entries(candidates).map(([name, m]) => (
          <div key={name} className={`ml-bar-row ${name === best ? 'is-best' : ''}`}>
            <span className="ml-bar-name mono">{name}</span>
            <span className="ml-bar-track">
              <i style={{ width: `${Math.round(m.f1_positive * 100)}%` }} />
            </span>
            <span className="ml-bar-val mono">{m.f1_positive.toFixed(3)}</span>
          </div>
        ))}
      </div>
      <span className="ml-bar-caption mono">POSITIVE-CLASS F1 · HELD-OUT TEST SET</span>
    </div>
  )
}

export function MachineLearning() {
  const { data, loading, error } = useAsync(() => api.models(), [])

  return (
    <section className="section ml-section" id="technology">
      <div className="container">
        <Reveal className="sec-head sec-head-split">
          <div>
            <span className="eyebrow">Technology</span>
            <h2 className="h-sec">Built on actual machine learning.</h2>
          </div>
          <p className="lede">
            PhishGuard uses natural-language processing with classical machine
            learning: TF-IDF feature extraction feeds three scikit-learn
            classifiers, compared on a stratified held-out test set and selected
            by positive-class F1 — not accuracy alone.
          </p>
        </Reveal>

        <div className="ml-algos">
          <Reveal className="ml-algo">
            <span className="mono ml-algo-n">A</span>
            <h4>Multinomial Naive Bayes</h4>
            <p>Fast probabilistic baseline over term frequencies.</p>
          </Reveal>
          <Reveal delay={80} className="ml-algo">
            <span className="mono ml-algo-n">B</span>
            <h4>Logistic Regression</h4>
            <p>Linear model with balanced class weighting and calibrated probabilities.</p>
          </Reveal>
          <Reveal delay={160} className="ml-algo">
            <span className="mono ml-algo-n">C</span>
            <h4>Linear SVM</h4>
            <p>Maximum-margin separation — typically strongest on sparse text.</p>
          </Reveal>
        </div>

        <Reveal delay={120} className="ml-results">
          {loading && (
            <div className="ml-state mono">LOADING MEASURED METRICS FROM BACKEND…</div>
          )}
          {error && (
            <div className="ml-state ml-state-off">
              <Icon name="terminal" size={18} />
              <p>
                Measured metrics are served by the local backend. Start it to view
                real evaluation results:
              </p>
              <code className="mono">python -m uvicorn main:app --reload</code>
            </div>
          )}
          {data && (
            <div className="ml-grid">
              <ModelBars label="Email model" entry={data.models.email} />
              <ModelBars label="SMS model" entry={data.models.sms} />
              <p className="ml-note mono">
                VALUES READ FROM models/metadata/*.json — PRODUCED BY THE TRAINING
                SCRIPTS, NOT HARDCODED. SMS “SPAM” ≠ PHISHING.
              </p>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------
   SECTION 8 — Final CTA
   ------------------------------------------------------------ */

export function FinalCTA() {
  return (
    <section className="section cta-section">
      <div className="container">
        <Reveal className="cta-block">
          <span className="cta-grid" aria-hidden="true" />
          <span className="eyebrow cta-eyebrow">Ready when you are</span>
          <h2 className="cta-title">
            Think before you click.
            <br />
            Check before you trust.
          </h2>
          <p>Analyze suspicious messages with PhishGuard.</p>
          <Link className="btn btn-dark" to="/app/scanner">
            Start Analyzing
            <Icon name="arrowRight" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------
   SECTION 9 — Footer
   ------------------------------------------------------------ */

export function Footer() {
  return (
    <footer className="footer" id="about">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo />
            <p>
              AI-powered phishing email and scam message detection. Classify
              suspicious content, estimate risk and understand exactly why a
              message was flagged.
            </p>
            <span className="chip">Academic project · Demonstration product</span>
          </div>

          <div className="footer-cols">
            <div className="footer-col">
              <h5 className="mono">PRODUCT</h5>
              <a href="#features">Features</a>
              <a href="#how">How It Works</a>
              <Link to="/app/scanner">Scanner</Link>
              <Link to="/app/history">Detection History</Link>
            </div>
            <div className="footer-col">
              <h5 className="mono">PROJECT</h5>
              <Link to="/app/project">About Project</Link>
              <Link to="/app/models">Model Intelligence</Link>
              <a href="#technology">Technology Stack</a>
            </div>
            <div className="footer-col">
              <h5 className="mono">TEAM</h5>
              <span>Muhammad Abdullah Noor</span>
              <span>Mehrab Fiaz</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span className="mono">© 2026 PHISHGUARD</span>
          <span className="mono footer-bottom-mid">DON&rsquo;T TRUST. VERIFY.</span>
          <span className="mono">PYTHON · FASTAPI · SCIKIT-LEARN · REACT</span>
        </div>
      </div>
    </footer>
  )
}
