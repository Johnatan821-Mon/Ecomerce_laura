import { useEffect } from 'react'
import { api } from '@/api/client'
import { useAuth } from '@/store/auth'
import { useCart } from '@/store/cart'

/** Con sesión de cliente, guarda el carrito en la cuenta (con una pausa para agrupar cambios). */
export function useCartSync() {
  const userId = useAuth((s) => (s.user?.role === 'CLIENTE' ? s.user.id : null))
  useEffect(() => {
    if (!userId) return
    let t: ReturnType<typeof setTimeout> | undefined
    const unsub = useCart.subscribe((s, prev) => {
      if (s.lines === prev.lines) return
      clearTimeout(t)
      t = setTimeout(() => {
        api
          .put(
            '/me/cart',
            s.lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
          )
          .catch(() => undefined)
      }, 800)
    })
    return () => {
      clearTimeout(t)
      unsub()
    }
  }, [userId])
}
