import { Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { DoseLabel, DoseRow, QuantityStepper } from '@/components/ui/commerce'
import { Input, NativeSelect } from '@/components/ui/form'
import { useCart } from '@/store/cart'
import type { CartLine } from '@/types'
import { cn } from '@/utils/cn'
import { DEPARTMENTS } from '@/utils/colombia'
import { formatCOP } from '@/utils/format'
import { ProductImage } from '../catalog/ProductImage'
import type { useCartTotals } from './useCartTotals'

type Totals = ReturnType<typeof useCartTotals>

export function CartLines({
  lines,
  compact,
  onNavigate,
}: {
  lines: CartLine[]
  compact?: boolean
  onNavigate?: () => void
}) {
  const { setQuantity, remove } = useCart()
  return (
    <ul className="divide-y divide-line">
      {lines.map((l) => (
        <li key={l.variantId} className="flex gap-3 py-4">
          <Link
            to={`/producto/${l.slug}`}
            onClick={onNavigate}
            className={cn(
              'shrink-0 overflow-hidden rounded-card',
              compact ? 'h-20 w-20' : 'h-24 w-24 md:h-28 md:w-28',
            )}
            tabIndex={-1}
            aria-hidden
          >
            <ProductImage src={l.image} alt={l.name} />
          </Link>
          <div className="min-w-0 flex-1">
            <Link
              to={`/producto/${l.slug}`}
              onClick={onNavigate}
              className="font-bold leading-tight hover:underline"
            >
              {l.name}
            </Link>
            <p className="text-sm text-bosque/70">{l.variantLabel}</p>
            <p className="num text-sm">{formatCOP(l.unitPrice)} c/u</p>
            {l.quantity >= l.maxQuantity && (
              <p className="text-sm font-semibold text-alerta">Máximo disponible</p>
            )}
            <div className="mt-2 flex items-center justify-between gap-2">
              <QuantityStepper
                size="sm"
                value={l.quantity}
                max={l.maxQuantity}
                onChange={(n) => setQuantity(l.variantId, n)}
                label={`Cantidad de ${l.name}`}
              />
              <span className="num font-bold">{formatCOP(l.unitPrice * l.quantity)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => remove(l.variantId)}
            className="self-start rounded-full p-2 text-bosque/60 hover:bg-alerta-soft hover:text-alerta"
            aria-label={`Quitar ${l.name} del carrito`}
          >
            <Trash2 className="h-4 w-4" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  )
}

/** Barra de progreso hacia el envío gratis (solo si la tienda lo configuró). */
export function FreeShippingBar({ t }: { t: Totals }) {
  if (!t.freeShippingFrom) return null
  const pct = Math.min(100, Math.round(((t.subtotal - t.discount) / t.freeShippingFrom) * 100))
  return (
    <div>
      <p className="text-sm font-semibold" aria-live="polite">
        {t.freeShipping
          ? 'Tu pedido tiene envío gratis.'
          : `Te faltan ${formatCOP(t.missingForFree)} para el envío gratis.`}
      </p>
      <div
        className="mt-1.5 h-3 overflow-hidden rounded-full border-2 border-bosque bg-white"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progreso hacia el envío gratis"
      >
        <div className="h-full bg-capsula transition-[width] duration-300" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export function ShippingEstimator() {
  const shipTo = useCart((s) => s.shipTo)
  const setShipTo = useCart((s) => s.setShipTo)
  const [department, setDepartment] = useState(shipTo?.department ?? '')
  const [city, setCity] = useState(shipTo?.city ?? '')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    setShipTo(department ? { department, city: city.trim() } : null)
  }
  return (
    <form onSubmit={submit} className="space-y-2" aria-label="Calcular envío">
      <p className="font-semibold">Calcula el envío</p>
      <div className="flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="est-dep">
          Departamento
        </label>
        <NativeSelect
          id="est-dep"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="h-10 min-w-40 flex-1"
        >
          <option value="">Departamento</option>
          {DEPARTMENTS.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </NativeSelect>
        <label className="sr-only" htmlFor="est-city">
          Ciudad o municipio
        </label>
        <Input
          id="est-city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Ciudad"
          className="h-10 min-w-32 flex-1"
        />
        <Button type="submit" size="sm" variant="outline" className="h-10">
          Calcular
        </Button>
      </div>
    </form>
  )
}

export function CouponForm() {
  const code = useCart((s) => s.couponCode)
  const setCoupon = useCart((s) => s.setCoupon)
  const [value, setValue] = useState('')
  if (code)
    return (
      <p className="flex items-center justify-between gap-2 text-sm">
        <span>
          Cupón <b>{code}</b>
        </span>
        <button type="button" className="link" onClick={() => setCoupon(null)}>
          Quitar cupón
        </button>
      </p>
    )
  return (
    <form
      className="flex gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (value.trim()) setCoupon(value.trim().toUpperCase())
      }}
    >
      <label htmlFor="coupon" className="sr-only">
        Código de cupón
      </label>
      <Input
        id="coupon"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Código de cupón"
        className="h-10 uppercase"
        autoComplete="off"
      />
      <Button type="submit" size="sm" variant="capsula" className="h-10">
        Usar cupón
      </Button>
    </form>
  )
}

/** Resumen en forma de etiqueta de dosis: el total que se ve aquí es el del mensaje de WhatsApp. */
export function OrderSummary({
  t,
  title = 'Resumen del pedido',
  className,
}: {
  t: Totals
  title?: string
  className?: string
}) {
  const count = t.lines.reduce((n, l) => n + l.quantity, 0)
  return (
    <DoseLabel
      title={title}
      subtitle={`${count} ${count === 1 ? 'producto' : 'productos'}`}
      className={className}
    >
      <DoseRow label="Subtotal" value={formatCOP(t.subtotal)} thick />
      {t.savings > 0 && (
        <DoseRow label="Ahorro frente al precio anterior" value={formatCOP(t.savings)} indent />
      )}
      {t.coupon.code && (
        <DoseRow
          label={`Cupón ${t.coupon.code}`}
          value={t.coupon.loading ? 'Validando…' : t.coupon.error ? 'No aplica' : `-${formatCOP(t.discount)}`}
        />
      )}
      <DoseRow
        label={t.zone && !t.freeShipping ? `Envío (${t.zone.days})` : 'Envío'}
        value={
          t.freeShipping
            ? 'Gratis'
            : t.shipping !== null
              ? formatCOP(t.shipping)
              : t.hasDestination
                ? 'Se acuerda por WhatsApp'
                : 'Según tu ciudad'
        }
      />
      <DoseRow
        label="Total"
        value={<span className="condensed text-3xl">{formatCOP(t.total)}</span>}
        strong
        thick
      />
      {t.coupon.error && (
        <p role="alert" className="border-t border-bosque pt-2 text-sm text-alerta">
          {t.coupon.error}
        </p>
      )}
      {t.shipping === null && !t.freeShipping && (
        <p className="border-t border-bosque pt-2 text-xs">
          El total no incluye el envío hasta conocer tu ciudad.
        </p>
      )}
    </DoseLabel>
  )
}
