import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AuthForm,
  Header,
  type AuthFormValues,
  type AuthMode,
} from '../components'

export function LoginPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const mode: AuthMode =
    searchParams.get('mode') === 'signup' ? 'signup' : 'login'

  const handleModeChange = (nextMode: AuthMode) => {
    setStatusMessage(null)
    setSearchParams(nextMode === 'signup' ? { mode: 'signup' } : {}, {
      replace: true,
    })
  }

  const handleSubmit = (values: AuthFormValues) => {
    setStatusMessage(
      values.mode === 'signup'
        ? `Ready to register ${values.name} (${values.email}). Backend auth not connected yet.`
        : `Ready to sign in as ${values.email}. Backend auth not connected yet.`,
    )
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-6 sm:px-10">
      <Header />

      <div className="flex flex-1 items-center justify-center py-10">
        <AuthForm
          mode={mode}
          onModeChange={handleModeChange}
          onSubmit={handleSubmit}
          statusMessage={statusMessage}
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
