export type UserRole = 'admin' | 'employee'

export type AuthUser = {
  id: string
  name: string
  email: string
  role: UserRole
}

export type AuthTokens = {
  accessToken: string
  refreshToken: string
}

export type AuthSession = AuthTokens & {
  user: AuthUser
}

const AUTH_STORAGE_KEY = 'srms-auth'

export function getAuthSession(): AuthSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthSession) : null
  } catch {
    return null
  }
}

export function getAccessToken(): string | null {
  return getAuthSession()?.accessToken ?? null
}

export function getRefreshToken(): string | null {
  return getAuthSession()?.refreshToken ?? null
}

export function setAuthSession(session: AuthSession): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function updateAuthTokens(tokens: AuthTokens): void {
  const current = getAuthSession()
  if (!current) return
  setAuthSession({ ...current, ...tokens })
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY)
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}
