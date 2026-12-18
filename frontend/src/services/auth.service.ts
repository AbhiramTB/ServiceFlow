import {
  clearAuthSession,
  setAuthSession,
  updateAuthTokens,
  type AuthSession,
  type AuthTokens,
  type AuthUser,
} from '../utils'
import { apiClient } from './api'

type ApiResponse<T> = {
  success: boolean
  message: string
  data: T
}

export type LoginPayload = {
  email: string
  password: string
}

export type SignupPayload = {
  name: string
  email: string
  password: string
}

async function authenticate(
  endpoint: string,
  payload: LoginPayload | SignupPayload,
): Promise<AuthSession> {
  const { data } = await apiClient.post<ApiResponse<AuthSession>>(
    endpoint,
    payload,
  )
  setAuthSession(data.data)
  return data.data
}

export const authService = {
  login(payload: LoginPayload): Promise<AuthSession> {
    return authenticate('/auth/login', payload)
  },

  adminLogin(payload: LoginPayload): Promise<AuthSession> {
    return authenticate('/auth/admin/login', payload)
  },

  signup(payload: SignupPayload): Promise<AuthSession> {
    return authenticate('/auth/signup', payload)
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const { data } = await apiClient.post<ApiResponse<AuthTokens>>(
      '/auth/refresh',
      { refreshToken },
    )
    updateAuthTokens(data.data)
    return data.data
  },

  async me(): Promise<AuthUser> {
    const { data } = await apiClient.get<ApiResponse<{ user: AuthUser }>>(
      '/auth/me',
    )
    return data.data.user
  },

  logout(): void {
    clearAuthSession()
  },
}
