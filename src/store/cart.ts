import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartLine } from '@/types'

interface CartState {
  lines: CartLine[]
  add: (line: Omit<CartLine, 'quantity'>, quantity?: number) => void
  setQuantity: (variantId: string, quantity: number) => void
  remove: (variantId: string) => void
  clear: () => void
}

const clamp = (n: number, max: number) => Math.max(1, Math.min(Math.floor(n), Math.max(1, max)))

/** Carrito guardado en el navegador. El backend revalida precios y stock al registrar el pedido. */
export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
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
      clear: () => set({ lines: [] }),
    }),
    { name: 'hd-cart', version: 1 },
  ),
)

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0)
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.unitPrice * l.quantity, 0)
/** Ahorro real: solo cuenta líneas con precio anterior registrado. */
export const cartSavings = (lines: CartLine[]) =>
  lines.reduce((n, l) => n + (l.previousPrice ? (l.previousPrice - l.unitPrice) * l.quantity : 0), 0)
