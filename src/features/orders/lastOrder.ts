import type { PublicOrder } from '@/types'

/** El último pedido registrado en esta pestaña, para la pantalla de confirmación sin pedir el celular. */
const KEY = 'hd-last-order'

export const saveLastOrder = (o: PublicOrder) => sessionStorage.setItem(KEY, JSON.stringify(o))

export function readLastOrder(code: string): PublicOrder | null {
  try {
    const o = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as PublicOrder | null
    return o?.code === code ? o : null
  } catch {
    return null
  }
}
