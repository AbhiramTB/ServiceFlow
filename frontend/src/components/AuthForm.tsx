import { useState, type FormEvent, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import {
  AUTH_COPY,
  AUTH_FIELDS,
  INITIAL_AUTH_FIELDS,
  toAuthPayload,
  validateAuth,
  type AuthFieldErrors,
  type AuthFields,
  type AuthFormValues,
  type AuthMode,
} from '../utils'
import { FormField } from './FormField'

export type { AuthFormValues, AuthMode }

export type AuthFormProps = {
  mode?: AuthMode
  initialMode?: AuthMode
  allowModeSwitch?: boolean
  title?: string
  subtitle?: string
  onModeChange?: (mode: AuthMode) => void
  onSubmit?: (values: AuthFormValues) => void | Promise<void>
  loading?: boolean
  footer?: ReactNode
}

export function AuthForm({
  mode: controlledMode,
  initialMode = 'login',
  allowModeSwitch = true,
  title,
  subtitle,
  onModeChange,
  onSubmit,
  loading = false,
  footer,
}: AuthFormProps) {
  const [internalMode, setInternalMode] = useState<AuthMode>(initialMode)
  const [fields, setFields] = useState<AuthFields>(INITIAL_AUTH_FIELDS)
  const [errors, setErrors] = useState<AuthFieldErrors>({})
  const [pending, setPending] = useState(false)

  const activeMode = controlledMode ?? internalMode
  const isBusy = loading || pending
  const copy = AUTH_COPY[activeMode]

  const setField = (key: keyof AuthFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const switchMode = (nextMode: AuthMode) => {
    if (nextMode === activeMode || isBusy) return
    if (controlledMode === undefined) setInternalMode(nextMode)
    setFields((prev) => ({ ...prev, password: '', confirmPassword: '' }))
    setErrors({})
    onModeChange?.(nextMode)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const nextErrors = validateAuth(activeMode, fields)
    const firstError = Object.values(nextErrors).find(Boolean)
    if (firstError) {
      setErrors(nextErrors)
      toast.error(firstError)
      return
    }
    if (!onSubmit) return

    setPending(true)
    try {
      await onSubmit(toAuthPayload(activeMode, fields))
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="card w-full max-w-md border border-base-300 bg-base-100 shadow-sm">
      <div className="card-body gap-4 p-6 sm:p-8">
        {allowModeSwitch && (
          <div role="tablist" className="tabs tabs-box grid grid-cols-2">
            {(['login', 'signup'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeMode === tab}
                className={`tab ${activeMode === tab ? 'tab-active font-medium' : ''}`}
                onClick={() => switchMode(tab)}
                disabled={isBusy}
              >
                {AUTH_COPY[tab].title}
              </button>
            ))}
          </div>
        )}

        <header>
          <h1 className="text-2xl font-bold text-base-content">
            {title ?? copy.title}
          </h1>
          <p className="mt-1 text-sm text-base-content/65">
            {subtitle ?? copy.subtitle}
          </p>
        </header>

        <form noValidate onSubmit={handleSubmit} className="space-y-2">
          {AUTH_FIELDS.filter((item) => !item.signupOnly || activeMode === 'signup').map((item) => (
            <FormField
              key={item.key}
              name={item.key}
              label={item.label}
              type={item.type ?? 'text'}
              placeholder={item.placeholder}
              autoComplete={item.autoComplete(activeMode)}
              value={fields[item.key]}
              onChange={(e) => setField(item.key, e.target.value)}
              error={errors[item.key]}
              disabled={isBusy}
            />
          ))}

          <button type="submit" className="btn btn-primary mt-2 w-full" disabled={isBusy}>
            {isBusy && <span className="loading loading-spinner loading-sm" />}
            {copy.title}
          </button>
        </form>

        {footer && <div className="border-t border-base-300/60 pt-3 text-center">{footer}</div>}
      </div>
    </section>
  )
}
