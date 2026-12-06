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

/**
 * Marca sin datos sensibles: indica que este navegador inició sesión alguna vez. Sin ella no se intenta
 * recuperar la sesión al abrir la app, y el visitante sin cuenta no genera un 401 en cada visita.
 */
export const SESSION_HINT = 'hd-session-hint'
const hint = (on: boolean) => {
  try {
    if (on) localStorage.setItem(SESSION_HINT, '1')
    else localStorage.removeItem(SESSION_HINT)
  } catch {
    // Modo privado sin almacenamiento: se intenta recuperar siempre.
  }
}
export const hasSessionHint = () => {
  try {
    return localStorage.getItem(SESSION_HINT) === '1'
  } catch {
    return true
  }
}

/** El access token vive solo en memoria; el refresh token va en cookie httpOnly del backend. */
export const useAuth = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  ready: false,
  setSession: (s) => {
    hint(true)
    set({ accessToken: s.accessToken, user: s.user, ready: true })
  },
  setReady: () => set({ ready: true }),
  clear: () => {
    hint(false)
    set({ accessToken: null, user: null, ready: true })
  },
}))
