import { api } from '@/api/client'
import { useCart } from '@/store/cart'
import type { CartLine } from '@/types'

/**
 * Al iniciar sesión une el carrito del navegador con el de la cuenta: suma cantidades por variante
 * (sin pasar el stock) y guarda el resultado en ambos lados.
 */
export async function syncCartOnLogin() {
  const remote = await api.get<CartLine[]>('/me/cart').then((r) => r.data)
  const local = useCart.getState().lines
  const merged = [...remote]
  for (const l of local) {
    const i = merged.findIndex((m) => m.variantId === l.variantId)
    if (i >= 0)
      merged[i] = { ...merged[i], quantity: Math.min(merged[i].quantity + l.quantity, merged[i].maxQuantity) }
    else merged.push(l)
  }
  useCart.setState({ lines: merged })
  await api.put(
    '/me/cart',
    merged.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
  )
}
