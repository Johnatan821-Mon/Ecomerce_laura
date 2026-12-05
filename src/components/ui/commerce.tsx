import { Minus, Plus } from 'lucide-react'
import type { ReactNode } from 'react'
import type { NutritionRow } from '@/types'
import { cn } from '@/utils/cn'
import { formatCOP } from '@/utils/format'

/* ---------- Selector de cantidad ---------- */
export function QuantityStepper({
  value,
  onChange,
  max,
  min = 1,
  label = 'Cantidad',
  size = 'md',
}: {
  value: number
  onChange: (n: number) => void
  max: number
  min?: number
  label?: string
  size?: 'sm' | 'md'
}) {
  const h = size === 'sm' ? 'h-9' : 'h-12'
  const btn = cn(
    'flex aspect-square items-center justify-center rounded-full text-bosque transition-colors hover:bg-menta disabled:opacity-35 disabled:hover:bg-transparent',
    h,
  )
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('inline-flex items-center rounded-full border-2 border-bosque', h)}
    >
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Quitar una unidad"
      >
        <Minus className="h-4 w-4" aria-hidden />
      </button>
      <output aria-live="polite" className="num min-w-8 text-center font-bold">
        {value}
      </output>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Agregar una unidad"
      >
        <Plus className="h-4 w-4" aria-hidden />
      </button>
    </div>
  )
}

/* ---------- Precio ---------- */
/** Muestra el precio anterior solo si es mayor que el actual (precio real registrado por el admin). */
export function PriceTag({
  price,
  previousPrice,
  size = 'md',
  className,
  from,
}: {
  price: number
  previousPrice?: number
  /** Muestra "Desde" cuando hay varias presentaciones. */
  from?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const hasPrevious = !!previousPrice && previousPrice > price
  const text = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl' }[size]
  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2', className)}>
      {from && <span className="text-sm">Desde</span>}
      <span className={cn('condensed num font-extrabold', text)}>
        <span className="sr-only">{hasPrevious ? 'Precio actual: ' : 'Precio: '}</span>
        {formatCOP(price)}
      </span>
      {hasPrevious && (
        <>
          <s className="num text-sm text-bosque/60">
            <span className="sr-only">Antes: </span>
            {formatCOP(previousPrice)}
          </s>
          <span className="rounded-full bg-alerta-soft px-2 text-xs font-bold text-alerta">
            Ahorras {formatCOP(previousPrice - price)}
          </span>
        </>
      )}
    </p>
  )
}

/* ---------- Etiqueta de dosis ---------- */
/**
 * Panel con reglas gruesas al estilo de la etiqueta de un suplemento. Es la firma visual de la
 * marca: tabla nutricional en la ficha y resumen del pedido.
 */
export function DoseLabel({
  title,
  subtitle,
  children,
  className,
}: {
  title: string
  subtitle?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn('rounded-label border-2 border-bosque bg-white p-4', className)}>
      <h3 className="text-3xl leading-none">{title}</h3>
      {subtitle && <div className="mt-1 text-sm">{subtitle}</div>}
      <div className="mt-2 border-t-[10px] border-bosque">{children}</div>
    </section>
  )
}

/** Fila de la etiqueta: nombre a la izquierda, valor a la derecha, regla fina debajo. */
export function DoseRow({
  label,
  value,
  strong,
  indent,
  thick,
}: {
  label: ReactNode
  value: ReactNode
  strong?: boolean
  indent?: boolean
  thick?: boolean
}) {
  return (
    <div
      className={cn(
        'flex items-baseline justify-between gap-4 border-bosque py-1.5',
        thick ? 'border-t-4' : 'border-t',
        indent && 'pl-4',
      )}
    >
      <span className={cn(strong && 'font-extrabold')}>{label}</span>
      <span className={cn('num text-right', strong && 'font-extrabold')}>{value}</span>
    </div>
  )
}

export function NutritionLabel({ serving, rows }: { serving?: string; rows: NutritionRow[] }) {
  return (
    <DoseLabel title="Información nutricional" subtitle={serving && <>Porción: {serving}</>}>
      <div className="flex justify-end py-1 text-xs font-bold">% valor diario</div>
      {rows.map((r, i) => (
        <DoseRow
          key={r.label}
          label={
            <>
              <span className={cn(!r.indent && 'font-bold')}>{r.label}</span> {r.amount}
            </>
          }
          value={r.dailyValue ?? ''}
          indent={r.indent}
          thick={i === 0}
        />
      ))}
    </DoseLabel>
  )
}
