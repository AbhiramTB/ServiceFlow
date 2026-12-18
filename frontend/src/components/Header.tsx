import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ThemeSwitcher } from './ThemeSwitcher'

export type HeaderProps = {
  title?: string
  to?: string
  actions?: ReactNode
  showThemeSwitcher?: boolean
}

export function Header({
  title = 'Service Request Management System',
  to = '/',
  actions,
  showThemeSwitcher = true,
}: HeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-base-300 pb-5">
      <Link className="text-lg font-semibold text-base-content" to={to}>
        {title}
      </Link>
      <div className="flex items-center gap-2">
        {showThemeSwitcher && <ThemeSwitcher />}
        {actions}
      </div>
    </header>
  )
}
