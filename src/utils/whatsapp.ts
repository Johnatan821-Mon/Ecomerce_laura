import type { Order } from '@/types'
import { formatCOP, formatPhone } from './format'
import { STORE_NAME, WHATSAPP } from './constants'

export const waLink = (text: string, phone = WHATSAPP) =>
  `https://wa.me/${phone}?text=${encodeURIComponent(text)}`

/** Mensaje del pedido (plan §4.5). El total debe coincidir con el que muestra la web. */
export function buildWhatsAppMessage(order: Order) {
  const a = order.address
  const lines = order.lines.map(
    (l) => `• ${l.quantity} × ${l.name} ${l.variantLabel} – ${formatCOP(l.unitPrice * l.quantity)}`,
  )
  const totals = [
    `Subtotal: ${formatCOP(order.subtotal)}`,
    `Envío: ${formatCOP(order.shipping)}`,
    ...(order.discount ? [`Descuento: -${formatCOP(order.discount)}`] : []),
    `Total: ${formatCOP(order.total)}`,
  ].join(' · ')
  const where = [a.address, a.neighborhood, a.city, a.department].filter(Boolean).join(', ')
  return [
    `Hola ${STORE_NAME}, quiero hacer este pedido:`,
    `Pedido ${order.code}`,
    ...lines,
    totals,
    `Enviar a: ${where}`,
    `A nombre de: ${a.fullName} · ${formatPhone(a.phone)}`,
    ...(a.notes ? [`Notas: ${a.notes}`] : []),
  ].join('\n')
}
