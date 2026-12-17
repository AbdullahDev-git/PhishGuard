import { NavLink, Link } from 'react-router-dom'
import { useState } from 'react'
import { BrandMark, Icon } from './Icons'

const APP_NAV = [
  { to: '/app', end: true, label: 'Overview', icon: 'dashboard' },
  { to: '/app/scanner', label: 'Scanner', icon: 'radar' },
  { to: '/app/history', label: 'Detection History', icon: 'history' },
  { to: '/app/model', label: 'Model Intelligence', icon: 'neurology' },
  { to: '/app/project', label: 'Project Information', icon: 'info' },
]

export function Navbar({ variant = 'public' }) {
  const [menuOpen, setMenuOpen] = useState(false)

  if (variant === 'app') {
    return (
      <header className="app-mobile-header">
        <Link to="/app" className="app-brand">
          <BrandMark />
          <span className="app-brand-name">PhishGuard</span>
        </Link>
        <button type="button" className="mobile-nav-btn" aria-label="Toggle navigation" onClick={() => setMenuOpen((v) => !v)}>
          <Icon name="menu" size={20} />
        </button>
      </header>
    )
  }

  return (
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
          <button type="button" className="l-mobile-toggle" aria-label="Toggle navigation" onClick={() => setMenuOpen((v) => !v)}>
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
  )
}

export function AppSidebar({ open, onNavigate }) {
  return (
    <aside className={`app-sidebar ${open ? 'open' : ''}`} id="mobile-nav">
      <div>
        <div className="sidebar-top-pad">
          <Link to="/app" className="app-brand">
            <BrandMark />
            <span className="app-brand-name">PhishGuard</span>
          </Link>
          <span className="app-brand-ver">v0.9</span>
        </div>
        <nav aria-label="Primary" className="sidebar-nav">
          {APP_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
              onClick={onNavigate}
            >
              <Icon name={item.icon} size={18} className="nav-icon" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="sidebar-foot">
        <div className="demo-indicator">
          <span className="demo-dot" aria-hidden="true"></span>
          <span className="demo-label">Demo Mode</span>
        </div>
        <p className="demo-note">Illustrative telemetry until live ML weights are connected.</p>
      </div>
    </aside>
  )
}
