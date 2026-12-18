import type { ReactNode } from 'react'
import { useState } from 'react'
import { Header, PageHeader, RedirectToastify } from '../components'
import { authService } from '../services'
import { getAuthSession, getDashboardPath } from '../utils'

export type DashboardShellProps = {
  title: string
  description: string
  logoutRedirectTo?: string
  children?: ReactNode
}

export function DashboardShell({
  title,
  description,
  logoutRedirectTo = '/login',
  children,
}: DashboardShellProps) {
  const session = getAuthSession()
  const [signedOut, setSignedOut] = useState(false)

  if (signedOut) {
    return (
      <RedirectToastify to={logoutRedirectTo} message="Signed out" />
    )
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-6 py-6 sm:px-10">
      <Header
        to={session ? getDashboardPath(session.user.role) : '/'}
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
