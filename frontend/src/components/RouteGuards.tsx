import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import { authService } from '../services'
import { getAuthSession, getDashboardPath, type UserRole } from '../utils'
import { RedirectToastify } from './RedirectToastify'

export type ProtectedRouteProps = {
  allowedRoles?: UserRole[]
}

export function GuestRoute() {
  const session = getAuthSession()

  if (session) {
    return <Navigate to={getDashboardPath(session.user.role)} replace />
  }

  return <Outlet />
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const navigate = useNavigate()
  const session = getAuthSession()
  const accessToken = session?.accessToken
  const [verified, setVerified] = useState(Boolean(session))

  const isAdminOnly =
    allowedRoles?.length === 1 && allowedRoles[0] === 'admin'
  const loginPath = isAdminOnly ? '/admin/login' : '/login'

  useEffect(() => {
    if (!accessToken) return

    let active = true
    authService
      .me()
      .then((user) => {
        if (!active) return
        if (allowedRoles && !allowedRoles.includes(user.role)) {
          toast.error('You do not have access to this page', {
            id: 'role-denied',
          })
          navigate(getDashboardPath(user.role), { replace: true })
          return
        }
        setVerified(true)
      })
      .catch(() => {
        if (!active) return
        authService.logout()
        toast.error('Session expired. Please sign in again.', {
          id: 'session-expired',
        })
        navigate(loginPath, { replace: true })
      })

    return () => {
      active = false
    }
  }, [accessToken, allowedRoles, loginPath, navigate])

  if (!session) {
    return (
      <RedirectToastify
        to={loginPath}
        type="error"
        toastId="auth-required"
        message="Please sign in to continue"
      />
    )
  }

  if (allowedRoles && !allowedRoles.includes(session.user.role)) {
    return (
      <RedirectToastify
        to={getDashboardPath(session.user.role)}
        type="error"
        toastId="role-denied"
        message="You do not have access to this page"
      />
    )
  }

  if (!verified) return null

  return <Outlet />
}
