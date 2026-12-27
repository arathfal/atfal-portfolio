import { Link } from '@tanstack/react-router'
import ThemeToggle from './theme-toggle'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-header shadow-md shadow-shadow backdrop-blur-lg">
      <nav className="page-wrap flex flex-wrap items-center justify-between gap-2 py-2 sm:py-3">
        <div className="flex flex-wrap items-center gap-x-2 sm:gap-x-4">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="nav-link"
            activeProps={{ className: 'nav-link is-active' }}
          >
            Dashboard
          </Link>

          <Link
            to="/content"
            className="nav-link"
            activeProps={{ className: 'nav-link is-active' }}
          >
            Content
          </Link>

          <Link
            to="/projects"
            className="nav-link"
            activeProps={{ className: 'nav-link is-active' }}
          >
            Projects
          </Link>

          <Link
            to="/experiences"
            className="nav-link"
            activeProps={{ className: 'nav-link is-active' }}
          >
            Experiences
          </Link>
        </div>

        <ThemeToggle />
      </nav>
    </header>
  )
}
