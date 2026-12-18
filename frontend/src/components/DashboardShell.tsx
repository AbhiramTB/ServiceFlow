import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Header, PageHeader, RedirectToastify } from '../components'
import { authService } from '../services'
import { getAuthSession, getDashboardPath, type UserRole } from '../utils'

export type DashboardShellProps = {
  title: string
  description: string
  logoutRedirectTo?: string
  children?: ReactNode
}

const ROLE_NAV_LINKS: Record<UserRole, Array<{ to: string; label: string }>> = {
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/service-requests', label: 'Show All Services' },
    { to: '/admin/service-requests/new', label: 'Create Service' },
  ],
  employee: [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/my-services', label: 'Show My Services' },
  ],
}

export function DashboardShell({
  title,
  description,
  logoutRedirectTo = '/login',
  children,
}: DashboardShellProps) {
  const { pathname } = useLocation()
  const session = getAuthSession()
  const [signedOut, setSignedOut] = useState(false)

  if (signedOut) {
    return (
      <RedirectToastify to={logoutRedirectTo} message="Signed out" />
    )
  }

  const navLinks = session
    ? ROLE_NAV_LINKS[session.user.role].map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className={`btn btn-sm ${
            pathname === item.to ? 'btn-primary btn-soft' : 'btn-ghost'
          }`}
        >
          {item.label}
        </Link>
      ))
    : undefined

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 py-6 sm:px-10">
      <Header
        to={session ? getDashboardPath(session.user.role) : '/'}
        nav={navLinks}
        actions={
          <div className="flex items-center gap-2">
            {session && (
              <span className="badge badge-soft badge-primary">
                {session.user.name} ({session.user.role})
              </span>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                authService.logout()
                setSignedOut(true)
              }}
            >
              Sign out
            </button>
          </div>
        }
      />

      <PageHeader title={title} description={description} />

      <section className="flex-1">{children}</section>
    </div>
  )
}
