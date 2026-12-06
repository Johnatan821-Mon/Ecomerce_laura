import { useEffect } from 'react'
import { refresh } from '@/api/client'
import { hasSessionHint, useAuth } from '@/store/auth'

/** Al abrir la app intenta recuperar la sesión con la cookie de refresh. */
export function useBootstrapSession() {
  useEffect(() => {
    if (!hasSessionHint()) {
      useAuth.getState().setReady()
      return
    }
    refresh()
      .then((s) => useAuth.getState().setSession(s))
      .catch(() => useAuth.getState().setReady())
  }, [])
}
