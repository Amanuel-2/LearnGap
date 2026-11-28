import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { Brand } from './Brand'

export function SiteLayout({ children, apiStatus }) {
  return <div className="app-shell">
    <header className="site-header">
      <div className="header-inner"><Brand />
        <nav className="nav-links" aria-label="Main navigation">
          <Link to="/login" className="nav-login">Log in</Link>
          <Link to="/register" className="button button-dark button-small">Get started <ArrowUpRight size={15} /></Link>
        </nav>
      </div>
    </header>
    <main>{children}</main>
    <footer className="site-footer"><span>© 2025 LearnGap</span><span className="api-indicator"><i className={`status-dot ${apiStatus}`} />API {apiStatus}</span></footer>
  </div>
}
