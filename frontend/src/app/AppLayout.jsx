import { NavLink, Outlet, Link } from 'react-router-dom'
import Icon from '../components/Icons'
import { ShieldMark } from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import { useHealth } from '../lib/hooks'

const NAV = [
  { to: '/app', end: true, icon: 'overview', label: 'Overview' },
  { to: '/app/scanner', icon: 'scanner', label: 'Scanner' },
  { to: '/app/history', icon: 'history', label: 'Detection History' },
  { to: '/app/models', icon: 'cpu', label: 'Model Intelligence' },
  { to: '/app/project', icon: 'info', label: 'Project Information' },
]

export default function AppLayout() {
  const { health, error } = useHealth(15000)
  const online = Boolean(health) && !error

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sb-brand">
          <span style={{ color: 'var(--accent-ink)', display: 'grid', placeItems: 'center' }}>
            <ShieldMark size={24} />
          </span>
          <span className="sb-word">
            Phish<span>Guard</span>
          </span>
          <span className="sb-tag">SEC</span>
        </div>

        <nav className="sb-nav" aria-label="Application">
          <span className="sb-label">WORKSPACE</span>
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sb-link ${isActive ? 'active' : ''}`}
            >
              <Icon name={item.icon} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sb-foot">
          <span className={`sb-status ${online ? '' : 'off'}`}>
            <span className={`dot ${online ? 'dot-live' : 'dot-off'}`} />
            {online ? 'API CONNECTED' : 'API OFFLINE'}
          </span>
          <ThemeToggle className="theme-toggle-sb" />
          <Link to="/" className="sb-back">
            <Icon name="arrowRight" style={{ transform: 'rotate(180deg)' }} />
            Back to website
          </Link>
        </div>
      </aside>

      <main className="app-main">
        <Outlet context={{ online }} />
      </main>
    </div>
  )
}
