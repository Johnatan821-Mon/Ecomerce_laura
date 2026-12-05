import type { AuthSession } from '@/types'
import { api, refresh } from './client'

export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthSession>('/auth/login', { email, password }).then((r) => r.data),
  logout: () => api.post('/auth/logout'),
  refresh,
}
