import { Outlet, Link, useLocation } from 'react-router-dom'

export function AppLayout() {
  const { pathname } = useLocation()
  const active = (p: string) => (pathname.startsWith(p) ? 'active' : '')

  return (
    <div className="app-layout">
      <nav className="top-nav no-print">
        <Link to="/" className="nav-brand">AI Resume Builder</Link>
        <div className="nav-links">
          <Link to="/builder" className={active('/builder')}>Builder</Link>
          <Link to="/preview" className={active('/preview')}>Preview</Link>
          <Link to="/proof" className={active('/proof')}>Proof</Link>
          <Link to="/rb/01-problem" className={active('/rb')}>Build Track</Link>
        </div>
      </nav>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}
