// Copia de frontend/src/utils/pricing.ts. Mantener en sincronía: el frontend calcula lo mismo para mostrar
// totales y validar formularios antes de enviar.
import type { Coupon, ShippingZone } from './types.js'
import { normalize } from './format.js'

/** Tarifa por ciudad si existe; si no, la del departamento. `undefined` = no hay cobertura configurada. */
export function shippingZoneFor(zones: ShippingZone[], department?: string, city?: string) {
  if (!department) return undefined
  const d = normalize(department)
  const c = normalize(city ?? '')
  const inDept = zones.filter((z) => normalize(z.department) === d)
  return inDept.find((z) => z.city && c && normalize(z.city) === c) ?? inDept.find((z) => !z.city)
}

export type CouponCheck = { ok: true; discount: number } | { ok: false; reason: string }

export function checkCoupon(c: Coupon | undefined, subtotal: number, now = new Date()): CouponCheck {
  if (!c || !c.active) return { ok: false, reason: 'Ese cupón no existe o ya no está activo.' }
  if (now < new Date(c.startsAt)) return { ok: false, reason: 'Ese cupón todavía no está vigente.' }
  if (now > new Date(c.endsAt)) return { ok: false, reason: 'Ese cupón ya venció.' }
  if (c.maxUses > 0 && c.uses >= c.maxUses)
    return { ok: false, reason: 'Ese cupón ya se usó el máximo de veces.' }
  if (subtotal < c.minAmount)
    return {
      ok: false,
      reason: `Ese cupón aplica para compras desde ${c.minAmount.toLocaleString('es-CO')} pesos.`,
    }
  const raw = c.type === 'PERCENT' ? Math.round((subtotal * c.value) / 100) : c.value
  return { ok: true, discount: Math.min(raw, subtotal) }
}

export interface Totals {
  subtotal: number
  shipping: number | null
  discount: number
  total: number
  freeShipping: boolean
  /** Lo que falta para envío gratis; 0 si ya se alcanzó o no hay envío gratis. */
  missingForFree: number
}

/**
 * Totales del pedido. Lo usan el carrito, el checkout y el mock del backend, para que el total
 * del mensaje de WhatsApp coincida con el de la web.
 */
export function computeTotals(opts: {
  subtotal: number
  zone?: ShippingZone
  freeShippingFrom: number
  discount?: number
}): Totals {
  const { subtotal, zone, freeShippingFrom } = opts
  const discount = Math.min(opts.discount ?? 0, subtotal)
  const freeShipping = freeShippingFrom > 0 && subtotal - discount >= freeShippingFrom
  const shipping = freeShipping ? 0 : zone ? zone.price : null
  const missingForFree = freeShippingFrom > 0 ? Math.max(0, freeShippingFrom - (subtotal - discount)) : 0
  return {
    subtotal,
    shipping,
    discount,
    total: subtotal - discount + (shipping ?? 0),
    freeShipping,
    missingForFree,
  }
}
