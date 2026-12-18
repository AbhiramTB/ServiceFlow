import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { Header } from '../components'
import { authService } from '../services'
import { getAuthSession, type AuthSession } from '../utils'

export function HomePage() {
  const [session, setSession] = useState<AuthSession | null>(() =>
    getAuthSession(),
  )

  const handleLogout = () => {
    authService.logout()
    setSession(null)
    toast.success('Signed out')
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-6 sm:px-10">
      <Header
        actions={
          session ? (
            <div className="flex items-center gap-2">
              <span className="badge badge-soft badge-primary">
                {session.user.name} ({session.user.role})
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleLogout}
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link className="btn btn-ghost btn-sm" to="/login">
              Sign in
            </Link>
          )
        }
      />

      <section className="flex flex-1 items-center justify-center py-16">
        <div className="max-w-3xl text-center">
          <p className="mb-4 text-sm font-semibold tracking-wide text-primary uppercase">
            Simple service coordination
          </p>
          <h1 className="text-4xl leading-tight font-bold tracking-tight text-base-content sm:text-6xl">
            Service Request Management System
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-base-content/65 sm:text-lg">
            Create, assign, and track service requests from one organized
            workspace.
          </p>
          {!session && (
            <Link className="btn btn-primary mt-8 px-8" to="/login">
              Get Started
            </Link>
          )}
        </div>
      </section>

      <footer className="py-4 text-center text-sm text-base-content/50">
        Service Request Management System
      </footer>
    </div>
  )
}
