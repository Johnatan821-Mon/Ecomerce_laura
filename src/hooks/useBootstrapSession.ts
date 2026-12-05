import { useEffect } from 'react'
import { refresh } from '@/api/client'
import { useAuth } from '@/store/auth'

/** Al abrir la app intenta recuperar la sesión con la cookie de refresh. */
export function useBootstrapSession() {
  useEffect(() => {
    refresh()
      .then((s) => useAuth.getState().setSession(s))
      .catch(() => useAuth.getState().setReady())
  }, [])
}
