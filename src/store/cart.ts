import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartLine, OrderConflict } from '@/types'

interface ShipTo {
  department: string
  city: string
}

interface CartState {
  lines: CartLine[]
  /** Destino para estimar el envío antes del checkout. */
  shipTo: ShipTo | null
  couponCode: string | null
  add: (line: Omit<CartLine, 'quantity'>, quantity?: number) => void
  setQuantity: (variantId: string, quantity: number) => void
  remove: (variantId: string) => void
  clear: () => void
  setShipTo: (s: ShipTo | null) => void
  setCoupon: (code: string | null) => void
  /** Aplica precios y stock que devolvió el backend (respuesta 409 al registrar el pedido). */
  applyConflict: (c: OrderConflict) => void
}

const clamp = (n: number, max: number) => Math.max(1, Math.min(Math.floor(n), Math.max(1, max)))

/** Carrito guardado en el navegador. El backend revalida precios y stock al registrar el pedido. */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      shipTo: null,
      couponCode: null,
      add: (line, quantity = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.variantId === line.variantId)
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.variantId === line.variantId
                  ? { ...l, ...line, quantity: clamp(l.quantity + quantity, line.maxQuantity) }
                  : l,
              ),
            }
          }
          return { lines: [...s.lines, { ...line, quantity: clamp(quantity, line.maxQuantity) }] }
        }),
      setQuantity: (variantId, quantity) =>
        set((s) => ({
          lines: s.lines.map((l) =>
            l.variantId === variantId ? { ...l, quantity: clamp(quantity, l.maxQuantity) } : l,
          ),
        })),
      remove: (variantId) => set((s) => ({ lines: s.lines.filter((l) => l.variantId !== variantId) })),
      clear: () => set({ lines: [], couponCode: null }),
      setShipTo: (shipTo) => set({ shipTo }),
      setCoupon: (couponCode) => set({ couponCode }),
      applyConflict: (c) =>
        set((s) => ({
          lines: s.lines
            .map((l) => {
              const u = c.lines.find((x) => x.variantId === l.variantId)
              if (!u) return l
              return {
                ...l,
                unitPrice: u.price,
                maxQuantity: u.stock,
                quantity: Math.min(l.quantity, u.stock),
              }
            })
            .filter((l) => l.quantity > 0),
        })),
    }),
    {
      name: 'hd-cart',
      version: 2,
      migrate: (s) => ({ shipTo: null, couponCode: null, ...(s as object) }) as CartState,
    },
  ),
)

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0)
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.unitPrice * l.quantity, 0)
/** Ahorro real: solo cuenta líneas con precio anterior registrado. */
export const cartSavings = (lines: CartLine[]) =>
  lines.reduce((n, l) => n + (l.previousPrice ? (l.previousPrice - l.unitPrice) * l.quantity : 0), 0)
