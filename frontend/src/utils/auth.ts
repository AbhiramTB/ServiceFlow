export type AuthMode = 'login' | 'signup'

export type AuthFormValues =
  | { mode: 'login'; email: string; password: string }
  | { mode: 'signup'; name: string; email: string; password: string }

export const INITIAL_AUTH_FIELDS = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export type AuthFields = typeof INITIAL_AUTH_FIELDS
export type AuthFieldErrors = Partial<Record<keyof AuthFields, string>>

export const AUTH_COPY: Record<AuthMode, { title: string; subtitle: string }> = {
  login: { title: 'Sign in', subtitle: 'Access your service request workspace.' },
  signup: { title: 'Create account', subtitle: 'Sign up to submit and track requests.' },
}

export const AUTH_FIELDS: Array<{
  key: keyof AuthFields
  label: string
  type?: string
  placeholder: string
  signupOnly?: boolean
  autoComplete: (mode: AuthMode) => string
}> = [
  { key: 'name', label: 'Full name', placeholder: 'Alex Morgan', signupOnly: true, autoComplete: () => 'name' },
  { key: 'email', label: 'Email', type: 'email', placeholder: 'you@company.com', autoComplete: () => 'email' },
  { key: 'password', label: 'Password', type: 'password', placeholder: 'Enter password', autoComplete: (m) => (m === 'signup' ? 'new-password' : 'current-password') },
  { key: 'confirmPassword', label: 'Confirm password', type: 'password', placeholder: 'Re-enter password', signupOnly: true, autoComplete: () => 'new-password' },
]

export function validateAuth(mode: AuthMode, fields: AuthFields): AuthFieldErrors {
  const errors: AuthFieldErrors = {}
  if (mode === 'signup' && fields.name.trim().length < 2) {
    errors.name = 'Enter your full name.'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }
  if (fields.password.length < (mode === 'signup' ? 8 : 1)) {
    errors.password =
      mode === 'signup' ? 'Password must be at least 8 characters.' : 'Password is required.'
  }
  if (mode === 'signup' && fields.confirmPassword !== fields.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }
  return errors
}

export function toAuthPayload(mode: AuthMode, fields: AuthFields): AuthFormValues {
  const email = fields.email.trim()
  return mode === 'signup'
    ? { mode: 'signup', name: fields.name.trim(), email, password: fields.password }
    : { mode: 'login', email, password: fields.password }
}
