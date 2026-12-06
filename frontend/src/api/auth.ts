import type { AuthSession } from '@/types'
import { api, refresh } from './client'

export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthSession>('/auth/login', { email, password }).then((r) => r.data),
  register: (b: { name: string; email: string; phone?: string; password: string }) =>
    api.post<AuthSession>('/auth/register', b).then((r) => r.data),
  forgot: (email: string) => api.post('/auth/forgot-password', { email }),
  reset: (token: string, password: string) => api.post('/auth/reset-password', { token, password }),
  logout: () => api.post('/auth/logout'),
  refresh,
}
