import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuth } from '@/store/auth'
import type { AuthSession } from '@/types'
import { API_URL } from '@/utils/constants'

/** Cliente HTTP (base del hotel Camino Verde). Con VITE_USE_MOCKS, MSW responde a /api en el navegador. */
export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
})

api.interceptors.request.use((config) => {
  const token = useAuth.getState().accessToken
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

let refreshing: Promise<AuthSession> | null = null
const isAuthRoute = (url?: string) =>
  !!url && /\/auth\/(login|register|refresh|forgot-password|reset-password)/.test(url)

/** Renueva la sesión. Comparte la petición en vuelo para no gastar dos veces el mismo refresh token. */
export function refresh() {
  refreshing ??= api
    .post<AuthSession>('/auth/refresh')
    .then((r) => r.data)
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

/** Manejo global de 401: intenta renovar el access token una vez y reintenta; si falla, cierra la sesión. */
api.interceptors.response.use(
  (r) => r,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined
    if (error.response?.status === 401 && original && !original._retry && !isAuthRoute(original.url)) {
      original._retry = true
      try {
        const session = await refresh()
        useAuth.getState().setSession(session)
        return api(original)
      } catch {
        useAuth.getState().clear()
      }
    }
    return Promise.reject(error)
  },
)

/** Mensaje legible para el usuario a partir de cualquier error de la API. */
export function errorMessage(e: unknown, fallback = 'No pudimos completar la acción. Intenta de nuevo.') {
  if (axios.isAxiosError(e)) {
    const data = e.response?.data as { detail?: string; message?: string } | undefined
    const msg = data?.detail ?? data?.message
    if (msg) return msg
    if (!e.response) return 'No hay conexión con el servidor. Revisa tu internet e intenta de nuevo.'
  }
  return fallback
}

/** Código de negocio que envía el backend (por ejemplo `OUT_OF_STOCK`). */
export const errorCode = (e: unknown) =>
  axios.isAxiosError(e) ? (e.response?.data as { code?: string } | undefined)?.code : undefined
