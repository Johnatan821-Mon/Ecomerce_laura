import { create } from 'zustand'
import type { AuthSession, User } from '@/types'

interface AuthState {
  accessToken: string | null
  user: User | null
  /** true cuando ya se intentó recuperar la sesión al cargar la app. */
  ready: boolean
  setSession: (s: AuthSession) => void
  setReady: () => void
  clear: () => void
}

/** El access token vive solo en memoria; el refresh token va en cookie httpOnly del backend. */
export const useAuth = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  ready: false,
  setSession: (s) => set({ accessToken: s.accessToken, user: s.user, ready: true }),
  setReady: () => set({ ready: true }),
  clear: () => set({ accessToken: null, user: null, ready: true }),
}))
