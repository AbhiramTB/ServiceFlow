import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import logoUrl from '../assets/serviceflow-logo.png'
import { ThemeSwitcher } from './ThemeSwitcher'

export type HeaderProps = {
  title?: string
  to?: string
  nav?: ReactNode
  actions?: ReactNode
  showThemeSwitcher?: boolean
}

export function Header({
  title = 'ServiceFlow',
  to = '/',
  nav,
  actions,
  showThemeSwitcher = true,
}: HeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-base-300 pb-5">
      <div className="flex flex-wrap items-center gap-4">
        <Link
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-base-content"
          to={to}
        >
          <img
            src={logoUrl}
            alt="ServiceFlow logo"
            className="h-8 w-8 shrink-0 object-contain"
          />
          {title === 'ServiceFlow' ? (
            <span>
              Service<span className="text-primary">Flow</span>
            </span>
          ) : (
            <span>{title}</span>
          )}
        </Link>
        {nav && <nav className="flex flex-wrap items-center gap-1">{nav}</nav>}
      </div>
      <div className="flex items-center gap-2">
        {showThemeSwitcher && <ThemeSwitcher />}
        {actions}
      </div>
    </header>
  )
}
