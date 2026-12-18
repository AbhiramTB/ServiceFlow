import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import {
  AuthForm,
  Header,
  RedirectToastify,
  type AuthFormValues,
} from '../components'
import { authService, getApiErrorMessage } from '../services'
import { getDashboardPath } from '../utils'

export function AdminLoginPage() {
  const [redirectTo, setRedirectTo] = useState<string | null>(null)

  const handleSubmit = async (values: AuthFormValues) => {
    try {
      const session = await authService.adminLogin({
        email: values.email,
        password: values.password,
      })
      setRedirectTo(getDashboardPath(session.user.role))
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Admin authentication failed'))
    }
  }

  if (redirectTo) {
    return (
      <RedirectToastify
        to={redirectTo}
        message="Admin signed in successfully"
      />
    )
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-6 sm:px-10">
      <Header />

      <div className="flex flex-1 items-center justify-center py-10">
        <AuthForm
          mode="login"
          allowModeSwitch={false}
          title="Admin sign in"
          subtitle="Sign in with your administrator account."
          onSubmit={handleSubmit}
          footer={
            <div className="flex items-center justify-center gap-3">
              <Link className="btn btn-ghost btn-sm" to="/login">
                User sign in
              </Link>
              <Link className="btn btn-ghost btn-sm" to="/">
                Back to home
              </Link>
            </div>
          }
        />
      </div>
    </div>
  )
}
