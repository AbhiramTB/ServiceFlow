import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AuthForm,
  Header,
  RedirectToastify,
  type AuthFormValues,
  type AuthMode,
} from '../components'
import { authService, getApiErrorMessage } from '../services'
import { getDashboardPath } from '../utils'

export function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [redirect, setRedirect] = useState<{
    to: string
    message: string
  } | null>(null)

  const mode: AuthMode =
    searchParams.get('mode') === 'signup' ? 'signup' : 'login'

  const handleModeChange = (nextMode: AuthMode) => {
    setSearchParams(nextMode === 'signup' ? { mode: 'signup' } : {}, {
      replace: true,
    })
  }

  const handleSubmit = async (values: AuthFormValues) => {
    try {
      const session =
        values.mode === 'signup'
          ? await authService.signup({
              name: values.name,
              email: values.email,
              password: values.password,
            })
          : await authService.login({
              email: values.email,
              password: values.password,
            })

      setRedirect({
        to: getDashboardPath(session.user.role),
        message:
          values.mode === 'signup'
            ? 'Account created successfully'
            : 'Signed in successfully',
      })
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Authentication failed'))
    }
  }

  if (redirect) {
    return <RedirectToastify to={redirect.to} message={redirect.message} />
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-6 sm:px-10">
      <Header />

      <div className="flex flex-1 items-center justify-center py-10">
        <AuthForm
          mode={mode}
          onModeChange={handleModeChange}
          onSubmit={handleSubmit}
          footer={
            <div className="flex items-center justify-center gap-3">
              <Link className="btn btn-ghost btn-sm" to="/admin/login">
                Admin sign in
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
