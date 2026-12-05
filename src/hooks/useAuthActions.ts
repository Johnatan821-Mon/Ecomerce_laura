import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { authApi } from '@/api/auth'
import { toast } from '@/components/ui/feedback'
import { syncCartOnLogin } from '@/features/cart/sync'
import { useAuth } from '@/store/auth'
import { useCart } from '@/store/cart'
import type { AuthSession } from '@/types'

export const homeFor = (s: AuthSession) => (s.user.role === 'CLIENTE' ? '/mi-cuenta' : '/admin')

export function useAuthActions() {
  const qc = useQueryClient()
  const navigate = useNavigate()

  const signedIn = async (s: AuthSession, from?: string) => {
    useAuth.getState().setSession(s)
    if (s.user.role === 'CLIENTE') await syncCartOnLogin().catch(() => undefined)
    navigate(from && from !== '/login' ? from : homeFor(s), { replace: true })
  }

  const logout = async () => {
    await authApi.logout().catch(() => undefined)
    useAuth.getState().clear()
    // En equipos compartidos, el carrito de la cuenta no queda a la vista.
    useCart.getState().clear()
    qc.removeQueries({ queryKey: ['me'] })
    qc.removeQueries({ queryKey: ['admin'] })
    toast.info('Cerraste sesión')
    navigate('/')
  }

  return { signedIn, logout }
}
