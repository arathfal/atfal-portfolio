import { Link } from '@tanstack/react-router'
import ThemeToggle from './theme-toggle'

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-header px-4 backdrop-blur-lg">
      <nav className="page-wrap flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-3 sm:py-4">
        <div className="order-3 flex w-full flex-wrap items-center gap-x-4 gap-y-1 pb-1 text-sm font-semibold sm:order-0 sm:w-auto sm:flex-nowrap sm:pb-0">
          <Link
            to="/"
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
