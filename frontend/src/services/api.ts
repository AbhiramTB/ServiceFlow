import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import {
  clearAuthSession,
  getAccessToken,
  getRefreshToken,
  updateAuthTokens,
  type AuthTokens,
} from '../utils'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api'

type ApiResponse<T> = {
  success: boolean
  message: string
  data: T
}

type ApiErrorBody = {
  message?: string
  errors?: Record<string, string[] | undefined>
}

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean }

const AUTH_PUBLIC_ROUTES = [
  '/auth/login',
  '/auth/admin/login',
  '/auth/signup',
  '/auth/refresh',
]

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

let refreshPromise: Promise<AuthTokens> | null = null

async function requestNewTokens(): Promise<AuthTokens> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) throw new Error('Missing refresh token')

  const { data } = await axios.post<ApiResponse<AuthTokens>>(
    `${API_BASE_URL}/auth/refresh`,
    { refreshToken },
    { headers: { 'Content-Type': 'application/json' } },
  )

  updateAuthTokens(data.data)
  return data.data
}

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableConfig | undefined
    const isAuthRoute = AUTH_PUBLIC_ROUTES.some((route) =>
      original?.url?.includes(route),
    )

    if (error.response?.status !== 401 || !original || original._retry || isAuthRoute) {
      return Promise.reject(error)
    }

    original._retry = true

    try {
      refreshPromise ??= requestNewTokens().finally(() => {
        refreshPromise = null
      })
      const tokens = await refreshPromise
      original.headers.Authorization = `Bearer ${tokens.accessToken}`
      return apiClient(original)
    } catch (refreshError) {
      clearAuthSession()
      return Promise.reject(refreshError)
    }
  },
)

export function getApiErrorMessage(error: unknown, fallback = 'Request failed'): string {
  if (!axios.isAxiosError<ApiErrorBody>(error)) {
    return error instanceof Error ? error.message : fallback
  }

  const body = error.response?.data
  const firstFieldError = body?.errors
    ? Object.values(body.errors).flat().find(Boolean)
    : undefined

  return firstFieldError ?? body?.message ?? error.message ?? fallback
}
