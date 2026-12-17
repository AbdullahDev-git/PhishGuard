import { Link } from 'react-router-dom'
import { BrandMark } from './Icons'

export function Footer() {
  return (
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
  )
}
