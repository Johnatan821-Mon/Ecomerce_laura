import { Check } from 'lucide-react'
import { DoseLabel, DoseRow } from '@/components/ui/commerce'
import { Alert, Badge } from '@/components/ui/feedback'
import type { PublicOrder } from '@/types'
import { cn } from '@/utils/cn'
import { ORDER_STATUS_LABEL } from '@/utils/constants'
import { formatDateTime } from '@/utils/dates'
import { formatCOP, formatPhone } from '@/utils/format'
import { STATUS_FLOW, STATUS_TONE } from '@/utils/orders'

export const StatusBadge = ({ status }: { status: PublicOrder['status'] }) => (
  <Badge tone={STATUS_TONE[status]}>{ORDER_STATUS_LABEL[status]}</Badge>
)

/** Línea de tiempo del pedido. Es una secuencia real, por eso va numerada. */
export function OrderTimeline({ order }: { order: PublicOrder }) {
  if (order.status === 'CANCELADO' || order.status === 'VENCIDO')
    return (
      <Alert
        tone={order.status === 'CANCELADO' ? 'error' : 'warn'}
        title={`Pedido ${ORDER_STATUS_LABEL[order.status].toLowerCase()}`}
      >
        {order.status === 'VENCIDO'
          ? 'No se confirmó a tiempo y liberamos las unidades. Si aún lo quieres, haz el pedido de nuevo.'
          : 'Este pedido se canceló. Si tienes dudas, escríbenos por WhatsApp.'}
      </Alert>
    )
  const current = STATUS_FLOW.indexOf(order.status)
  const when = (s: PublicOrder['status']) => order.history.findLast((h) => h.status === s)?.at
  return (
    <ol className="space-y-0">
      {STATUS_FLOW.map((s, i) => {
        const done = i <= current
        const at = when(s)
        return (
          <li
            key={s}
            className="relative flex gap-4 pb-5 last:pb-0"
            aria-current={i === current ? 'step' : undefined}
          >
            {i < STATUS_FLOW.length - 1 && (
              <span
                className={cn(
                  'absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5',
                  i < current ? 'bg-bosque' : 'bg-line',
                )}
                aria-hidden
              />
            )}
            <span
              className={cn(
                'num flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold',
                done ? 'border-bosque bg-bosque text-white' : 'border-line bg-white text-bosque/50',
                i === current && 'bg-capsula text-bosque',
              )}
              aria-hidden
            >
              {done && i < current ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <div className={cn(!done && 'text-bosque/50')}>
              <p className="font-bold">{ORDER_STATUS_LABEL[s]}</p>
              {at && done && <p className="text-sm">{formatDateTime(at)}</p>}
              {s === 'DESPACHADO' && done && order.trackingNumber && (
                <p className="text-sm">
                  {order.carrier ?? 'Transportadora'} · guía <b>{order.trackingNumber}</b>
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function OrderDetail({ order }: { order: PublicOrder }) {
  const a = order.address
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <DoseLabel title={`Pedido ${order.code}`} subtitle={formatDateTime(order.createdAt)}>
        {order.lines.map((l, i) => (
          <DoseRow
            key={l.variantId}
            label={`${l.quantity} × ${l.name} ${l.variantLabel}`}
            value={formatCOP(l.unitPrice * l.quantity)}
            thick={i === 0}
          />
        ))}
        <DoseRow label="Subtotal" value={formatCOP(order.subtotal)} thick />
        {order.discount > 0 && (
          <DoseRow
            label={`Descuento${order.couponCode ? ` (${order.couponCode})` : ''}`}
            value={`-${formatCOP(order.discount)}`}
          />
        )}
        <DoseRow label="Envío" value={order.shipping ? formatCOP(order.shipping) : 'Gratis o por acordar'} />
        <DoseRow
          label="Total"
          value={<span className="condensed text-3xl">{formatCOP(order.total)}</span>}
          strong
          thick
        />
      </DoseLabel>
      <div className="space-y-4">
        <div>
          <h3 className="text-2xl">Envío</h3>
          <p>{a.fullName}</p>
          <p>{formatPhone(a.phone)}</p>
          <p>
            {[a.address, a.neighborhood].filter(Boolean).join(', ')}
            <br />
            {a.city}, {a.department}
          </p>
          {a.notes && <p className="text-sm text-bosque/70">Notas: {a.notes}</p>}
        </div>
        {order.paymentMethod && (
          <p>
            <b>Forma de pago acordada:</b> {order.paymentMethod}
          </p>
        )}
      </div>
    </div>
  )
}
