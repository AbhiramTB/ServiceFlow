import {
  clearAuthSession,
  setAuthSession,
  updateAuthTokens,
  type AuthSession,
  type AuthTokens,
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

export const authService = {
  async login(payload: LoginPayload): Promise<AuthSession> {
    const { data } = await apiClient.post<ApiResponse<AuthSession>>(
      '/auth/login',
      payload,
    )
    setAuthSession(data.data)
    return data.data
  },

  async signup(payload: SignupPayload): Promise<AuthSession> {
    const { data } = await apiClient.post<ApiResponse<AuthSession>>(
      '/auth/signup',
      payload,
    )
    setAuthSession(data.data)
    return data.data
  },

  async refresh(refreshToken: string): Promise<AuthTokens> {
    const { data } = await apiClient.post<ApiResponse<AuthTokens>>(
      '/auth/refresh',
      { refreshToken },
    )
    updateAuthTokens(data.data)
    return data.data
  },

  logout(): void {
    clearAuthSession()
  },
}
