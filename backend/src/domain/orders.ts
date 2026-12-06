// Copia de frontend/src/utils/orders.ts. Mantener en sincronía: el frontend calcula lo mismo para mostrar
// totales y validar formularios antes de enviar.
import type { Order, OrderStatus } from './types.js'

/** Flujo del plan §4.5. CANCELADO es posible desde cualquier estado antes de despachar. */
export const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  ENVIADO_WHATSAPP: ['CONFIRMADO', 'CANCELADO'],
  CONFIRMADO: ['PAGADO', 'CANCELADO'],
  PAGADO: ['EN_PREPARACION', 'CANCELADO'],
  EN_PREPARACION: ['DESPACHADO', 'CANCELADO'],
  DESPACHADO: ['ENTREGADO'],
  ENTREGADO: [],
  CANCELADO: [],
  VENCIDO: [],
}

export const STATUS_FLOW: OrderStatus[] = [
  'ENVIADO_WHATSAPP',
  'CONFIRMADO',
  'PAGADO',
  'EN_PREPARACION',
  'DESPACHADO',
  'ENTREGADO',
]

export const canMoveTo = (from: OrderStatus, to: OrderStatus) => NEXT_STATUS[from].includes(to)

/** Los estados que liberan el stock reservado. */
export const releasesStock = (s: OrderStatus) => s === 'CANCELADO' || s === 'VENCIDO'

/** Cuenta como venta: confirmado en adelante, sin cancelados ni vencidos. */
export const countsAsSale = (o: Pick<Order, 'status'>) =>
  !['CANCELADO', 'VENCIDO', 'ENVIADO_WHATSAPP'].includes(o.status)

export const isExpired = (o: Pick<Order, 'status' | 'expiresAt'>, now = new Date()) =>
  o.status === 'ENVIADO_WHATSAPP' && new Date(o.expiresAt) < now

export const orderCode = (n: number) => `HD-${String(n).padStart(5, '0')}`
