import Icon from '../components/Icons'

const PIPELINE = [
  {
    n: '01',
    title: 'Message Input',
    desc: 'Raw email or SMS text is accepted through the API with length validation per modality.',
  },
  {
    n: '02',
    title: 'Preprocessing',
    desc: 'Light normalization keeps URLs, punctuation and numbers intact — they carry signal.',
  },
  {
    n: '03',
    title: 'TF-IDF Features',
    desc: 'Word unigrams and bigrams are weighted into a sparse numeric feature matrix.',
  },
  {
    n: '04',
    title: 'Classification',
    desc: 'A trained scikit-learn LinearSVC scores the vector against learned patterns.',
  },
  {
    n: '05',
    title: 'Risk Analysis',
    desc: 'Confidence combines with transparent rule-based indicators into a risk level.',
  },
]

const STACK = [
  {
    group: 'BACKEND',
    items: [
      'Python 3.14',
      'FastAPI + Pydantic',
      'Uvicorn ASGI server',
      'SQLite history store',
      'Joblib model artifacts',
    ],
  },
  {
    group: 'MACHINE LEARNING',
    items: [
      'scikit-learn',
      'TF-IDF (1–2 grams, 30k features)',
      'Multinomial Naive Bayes',
      'Logistic Regression',
      'Linear SVM',
    ],
  },
  {
    group: 'FRONTEND',
    items: [
      'React 18',
      'Vite build tooling',
      'React Router v6',
      'Custom CSS design system',
      'No chart or UI framework',
    ],
  },
]

const TEAM = [
  {
    name: 'Muhammad Abdullah Noor',
    initials: 'MN',
    role: 'AI & BACKEND ENGINEERING',
    bio: 'Designed the detection pipeline: dataset curation, TF-IDF feature extraction, model training and evaluation, and the FastAPI service that powers every scan.',
  },
  {
    name: 'Mehrab Fiaz',
    initials: 'MF',
    role: 'PRODUCT & FRONTEND ENGINEERING',
    bio: 'Designed and built the PhishGuard product experience — the marketing site, scanner interface, detection log and model intelligence views.',
  },
]

export default function Project() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">About</span>
          <h1 className="page-title">Project Information</h1>
          <p className="page-sub">
            PhishGuard is an academic AI system for phishing email and scam
            message detection — engineered end to end, from dataset to interface.
          </p>
        </div>
        <div className="page-meta">
          TYPE · ACADEMIC PROJECT
          <br />
          STACK · PYTHON + REACT
          <br />
          STATUS · COMPLETE
        </div>
      </header>

      {/* Overview */}
      <section className="pi-section">
        <div className="pi-label">PROJECT OVERVIEW</div>
        <div className="pi-prose">
          <p>
            PhishGuard classifies suspicious messages as safe or threatening and
            explains why. It combines a supervised machine-learning model —
            trained on annotated email and SMS datasets — with a transparent
            rule-based indicator layer that surfaces urgency, credential
            requests, deceptive URLs and threatening language.
          </p>
          <p>
            The system is deliberately explainable: every verdict ships with its
            confidence, risk level, the exact phrases that raised suspicion and
            a plain-language explanation. No black boxes, no fabricated scores —
            evaluation metrics are produced by the training scripts and served
            unmodified to the interface.
          </p>
        </div>
      </section>

      {/* Methodology */}
      <section className="pi-section">
        <div className="pi-label">AI METHODOLOGY</div>
        <div className="pi-prose">
          <p>
            Messages are converted to numeric features with TF-IDF (word
            unigrams and bigrams, sublinear term frequency, a 30,000-feature
            cap). Three classical classifiers are then trained on the same
            stratified 80/20 split with a fixed seed of 42: Multinomial Naive
            Bayes as a fast probabilistic baseline, Logistic Regression with
            balanced class weighting, and Linear SVM for maximum-margin
            separation on sparse text.
          </p>
          <p>
            The deployed model is selected by positive-class F1 rather than raw
            accuracy, because the minority class — actual phishing or spam — is
            the one that matters. All three candidates are evaluated on the same
            held-out test set and compared side by side in Model Intelligence.
          </p>
        </div>
      </section>

      {/* Architecture */}
      <section className="pi-section">
        <div className="pi-label">ARCHITECTURE PIPELINE</div>
        <div className="pi-pipeline">
          {PIPELINE.map((stage) => (
            <div key={stage.n} className="pi-stage">
              <div className="pi-stage-n">{stage.n}</div>
              <h4>{stage.title}</h4>
              <p>{stage.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stack */}
      <section className="pi-section">
        <div className="pi-label">TECHNOLOGY STACK</div>
        <div className="pi-stack">
          {STACK.map((s) => (
            <div key={s.group} className="pi-stack-group">
              <h4>{s.group}</h4>
              <ul>
                {s.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="pi-section">
        <div className="pi-label">TEAM MEMBERS</div>
        <div className="pi-team">
          {TEAM.map((member) => (
            <div key={member.name} className="pi-member">
              <span className="pi-avatar">{member.initials}</span>
              <div>
                <h4>{member.name}</h4>
                <div className="pi-member-role">{member.role}</div>
                <p>{member.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Disclaimer */}
      <p className="pi-disclaimer">
        <strong style={{ color: 'var(--warning)' }}>Academic project.</strong>{' '}
        PhishGuard is built for study and demonstration. Model metrics reflect
        agreement with the source datasets&rsquo; annotations on a held-out test
        set, not guaranteed performance against live threats. Never rely on a
        single tool to decide whether a message is safe — verify independently.
      </p>
    </div>
  )
}
