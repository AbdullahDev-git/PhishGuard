import { Outlet, Link } from 'react-router-dom'
import { useState } from 'react'
import { BrandMark, Icon } from '../../components/Icons'
import { AppSidebar } from '../../components/Navbar'
import '../../styles/app.css'

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  return (
    <div className="app-shell">
      <header className="app-mobile-header">
        <Link to="/app" className="app-brand">
          <BrandMark />
          <span className="app-brand-name">PhishGuard</span>
        </Link>
        <button type="button" className="mobile-nav-btn" aria-label="Toggle navigation" onClick={() => setOpen((v) => !v)}>
          <Icon name="menu" size={20} />
        </button>
      </header>

      <AppSidebar open={open} onNavigate={() => setOpen(false)} />

      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
