import type { ComponentType, ReactNode } from 'react'
import { ResponsiveImage } from '../components/responsive-image'

interface NavItem {
  label: string
  href: string
}

interface NavLinkProps {
  href: string
  'aria-current'?: 'page'
  className: string
  children: ReactNode
}

interface HeaderProps {
  items: NavItem[]
  currentPath?: string
  LinkComponent?: ComponentType<NavLinkProps>
  children?: ReactNode
}

function DefaultLink(props: NavLinkProps) {
  return <a {...props} />
}

export default function Header({
  items,
  currentPath,
  LinkComponent = DefaultLink,
  children,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-header shadow-md shadow-shadow backdrop-blur-lg">
      <nav className="page-wrap flex flex-wrap items-center justify-between gap-2 py-2 sm:py-3">
        <div className="flex flex-wrap items-center gap-x-2 sm:gap-x-4">
          <div className="flex size-9 items-center justify-center border border-lemon/45 bg-lemon/10">
            <ResponsiveImage
              src="/images/Black Logo.png"
              width={22}
              height={22}
              alt="Logo"
              sizes="100%"
              priority
              className="shrink-0 dark:invert"
            />
          </div>
          {items.map((item) => (
            <LinkComponent
              key={item.href}
              href={item.href}
              aria-current={currentPath === item.href ? 'page' : undefined}
              className={`nav-link ${
                currentPath === item.href ? 'is-active' : ''
              }`}
            >
              {item.label}
            </LinkComponent>
          ))}
        </div>

        {children}
      </nav>
    </header>
  )
}
