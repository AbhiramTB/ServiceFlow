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

export function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [redirectMessage, setRedirectMessage] = useState<string | null>(null)

  const mode: AuthMode =
    searchParams.get('mode') === 'signup' ? 'signup' : 'login'

  const handleModeChange = (nextMode: AuthMode) => {
    setSearchParams(nextMode === 'signup' ? { mode: 'signup' } : {}, {
      replace: true,
    })
  }

  const handleSubmit = async (values: AuthFormValues) => {
    try {
      if (values.mode === 'signup') {
        await authService.signup({
          name: values.name,
          email: values.email,
          password: values.password,
        })
        setRedirectMessage('Account created successfully')
        return
      }

      await authService.login({
        email: values.email,
        password: values.password,
      })
      setRedirectMessage('Signed in successfully')
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Authentication failed'))
    }
  }

  if (redirectMessage) {
    return <RedirectToastify to="/" message={redirectMessage} />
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
            <Link className="btn btn-ghost btn-sm" to="/">
              Back to home
            </Link>
          }
        />
      </div>
    </div>
  )
}
