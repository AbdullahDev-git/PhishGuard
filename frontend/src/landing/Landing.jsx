import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Logo from '../components/Logo'
import Icon from '../components/Icons'
import ShieldVisual from '../components/ShieldVisual'
import Reveal from '../components/Reveal'
import { Problem, HowItWorks, Features, MachineLearning, FinalCTA, Footer } from './Sections'

function Navbar() {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`nav ${scrolled ? 'nav-scrolled' : ''}`}>
      <div className="container nav-inner">
        <Logo />

        <nav className="nav-links" aria-label="Primary">
          <a href="#features">Features</a>
          <a href="#how">How It Works</a>
          <a href="#technology">Technology</a>
          <a href="#about">About</a>
        </nav>

        <div className="nav-actions">
          <Link className="nav-signin" to="/app">
            Dashboard
          </Link>
          <Link className="btn btn-lime btn-sm" to="/app/scanner">
            Get Started
            <Icon name="arrowRight" size={14} />
          </Link>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="hero">
      <div className="grid-texture" />
      <div className="noise" />
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="chip chip-lime hero-chip">
            <span className="dot dot-live" />
            AI-Powered Message Security
          </span>

          <h1 className="hero-title">
            DON&rsquo;T TRUST.
            <br />
            <span className="hero-title-accent">VERIFY.</span>
          </h1>

          <p className="hero-sub">
            Identify phishing emails and scam messages before they put your
            information at risk.
          </p>

          <div className="hero-ctas">
            <Link className="btn btn-lime" to="/app/scanner">
              Analyze a Message
              <Icon name="arrowRight" />
            </Link>
            <a className="btn btn-ghost" href="#how">
              Explore How It Works
            </a>
          </div>

          <div className="hero-meta mono">
            <span>EMAIL + SMS</span>
            <span className="hero-meta-sep" />
            <span>TF-IDF FEATURES</span>
            <span className="hero-meta-sep" />
            <span>SCIKIT-LEARN</span>
          </div>
        </div>

        <div className="hero-visual">
          <ShieldVisual state="idle" readout="AWAITING SCAN" />
        </div>
      </div>

      <div className="hero-footer container">
        <span className="mono hero-footer-label">01 / DETECTION ENGINE</span>
        <span className="hero-footer-line" />
        <span className="mono hero-footer-label">RISK-SIGNAL ANALYSIS</span>
      </div>
    </section>
  )
}

function ProductPreview() {
  return (
    <section className="section preview-section">
      <div className="container">
        <Reveal className="preview-head">
          <span className="eyebrow">The Interface</span>
          <h2 className="h-sec">
            A precision instrument
            <br />
            for suspicious messages.
          </h2>
        </Reveal>

        <Reveal delay={120}>
          <div className="preview-window">
            <div className="pw-bar">
              <span className="pw-dots">
                <i /><i /><i />
              </span>
              <span className="pw-url mono">phishguard.app / scanner</span>
              <span className="chip pw-demo">Demonstration data</span>
            </div>

            <div className="pw-body">
              <div className="pw-modes">
                <span className="pw-mode on">Email</span>
                <span className="pw-mode">SMS</span>
                <span className="pw-mode-note mono">MODE SELECTOR</span>
              </div>

              <div className="pw-message">
                <p>
                  URGENT: Your account will be suspended{' '}
                  <mark className="hl">within 24 hours</mark>.{' '}
                  <mark className="hl">Verify your password</mark> immediately at{' '}
                  <mark className="hl">http://192.168.1.10/login</mark> to avoid{' '}
                  <mark className="hl">legal action</mark>.
                </p>
              </div>

              <div className="pw-actions">
                <span className="btn btn-lime btn-sm pw-fake-btn">
                  Analyze Message
                  <Icon name="arrowRight" size={14} />
                </span>
                <span className="mono pw-counter">162 / 20,000</span>
              </div>

              <div className="pw-result">
                <div className="pw-result-main">
                  <span className="pw-result-label mono">CLASSIFICATION</span>
                  <strong className="pw-result-verdict threat">Phishing Email</strong>
                  <div className="pw-result-pills">
                    <span className="pill pill-high">High risk</span>
                    <span className="pill pill-threat">91% confidence</span>
                  </div>
                </div>
                <div className="pw-result-indicators">
                  <span className="pw-result-label mono">SUSPICIOUS INDICATORS</span>
                  <ul>
                    <li><Icon name="zap" size={13} /> Urgent time-pressure language</li>
                    <li><Icon name="shield" size={13} /> Password or credential request</li>
                    <li><Icon name="link" size={13} /> Non-HTTPS URL with raw IP</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default function Landing() {
  return (
    <div className="landing">
      <Navbar />
      <Hero />
      <ProductPreview />
      <Problem />
      <HowItWorks />
      <Features />
      <MachineLearning />
      <FinalCTA />
      <Footer />
    </div>
  )
}
