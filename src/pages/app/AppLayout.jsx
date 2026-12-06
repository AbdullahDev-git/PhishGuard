import { NavLink, Outlet, Link } from 'react-router-dom'
import { useState } from 'react'
import { BrandMark, Icon } from '../../components/Icons'
import '../../styles/app.css'

const nav = [
  { to: '/app', end: true, label: 'Overview', icon: 'dashboard' },
  { to: '/app/scanner', label: 'Scanner', icon: 'radar' },
  { to: '/app/history', label: 'Detection History', icon: 'history' },
  { to: '/app/model', label: 'Model Intelligence', icon: 'neurology' },
  { to: '/app/project', label: 'Project Information', icon: 'info' },
]

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  return (
    <div className="app-shell">
      <header className="app-mobile-header">
        <Link to="/app" className="app-brand">
          <BrandMark />
          <span className="app-brand-name">PhishGuard</span>
        </Link>
        <button type="button" className="mobile-nav-btn" aria-label="Toggle navigation" onClick={() => setOpen(v => !v)}>
          <Icon name="menu" size={20} />
        </button>
      </header>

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
            {nav.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}
                onClick={() => setOpen(false)}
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

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
