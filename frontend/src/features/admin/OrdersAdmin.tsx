import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { z } from 'zod'
import { adminApi, type ManualOrder } from '@/api/admin'
import { errorMessage } from '@/api/client'
import { Button } from '@/components/ui/button'
import { DoseLabel, DoseRow, QuantityStepper } from '@/components/ui/commerce'
import { Alert, EmptyState, PageLoader, Skeleton } from '@/components/ui/feedback'
import { Field, Input, NativeSelect, Textarea } from '@/components/ui/form'
import { Modal } from '@/components/ui/overlay'
import { WhatsAppIcon } from '@/components/WhatsAppFab'
import { OrderDetail, StatusBadge } from '@/features/orders/OrderView'
import { useSettings, useZones } from '@/hooks/queries'
import type { Order, OrderStatus } from '@/types'
import { variantLabel } from '@/utils/catalog'
import { cn } from '@/utils/cn'
import { DEPARTMENTS } from '@/utils/colombia'
import { ORDER_STATUS_LABEL } from '@/utils/constants'
import { formatDateTime } from '@/utils/dates'
import { formatCOP, normalize } from '@/utils/format'
import { NEXT_STATUS, STATUS_FLOW } from '@/utils/orders'
import { computeTotals, shippingZoneFor } from '@/utils/pricing'
import { addressSchema } from '@/utils/validation'
import { waLink } from '@/utils/whatsapp'
import { toInt, useSave } from './helpers'
import { AdminHeader, AdminSection, MutationError } from './ui'

const ALL: OrderStatus[] = [...STATUS_FLOW, 'CANCELADO', 'VENCIDO']

export function OrdersPage() {
  const [sp, setSp] = useSearchParams()
  const estado = sp.get('estado') ?? ''
  const view = sp.get('vista') === 'tablero' ? 'tablero' : 'tabla'
  const [q, setQ] = useState(sp.get('q') ?? '')
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp)
    if (v) n.set(k, v)
    else n.delete(k)
    setSp(n, { replace: true })
  }
  const orders = useQuery({
    queryKey: ['admin', 'orders', estado, sp.get('q')],
    queryFn: () =>
      adminApi.orders({
        estado: view === 'tabla' ? estado || undefined : undefined,
        q: sp.get('q') || undefined,
      }),
  })

  return (
    <div>
      <AdminHeader
        title="Pedidos"
        actions={
          <Button asChild>
            <Link to="/admin/pedidos/nuevo">Crear pedido manual</Link>
          </Button>
        }
      />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <form
          role="search"
          className="relative min-w-60 flex-1"
          onSubmit={(e) => {
            e.preventDefault()
            set('q', q.trim())
          }}
        >
          <label htmlFor="orders-q" className="sr-only">
            Buscar pedidos
          </label>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-bosque/50"
            aria-hidden
          />
          <Input
            id="orders-q"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Código, cliente, celular o ciudad"
            className="rounded-full pl-12"
          />
        </form>
        {view === 'tabla' && (
          <label className="flex items-center gap-2">
            <span className="text-sm font-semibold">Estado</span>
            <NativeSelect
              value={estado}
              onChange={(e) => set('estado', e.target.value)}
              className="w-56 rounded-full"
            >
              <option value="">Todos</option>
              {ALL.map((s) => (
                <option key={s} value={s}>
                  {ORDER_STATUS_LABEL[s]}
                </option>
              ))}
            </NativeSelect>
          </label>
        )}
        <div className="flex rounded-full border-2 border-bosque p-0.5" role="group" aria-label="Vista">
          {(['tabla', 'tablero'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => set('vista', v === 'tabla' ? '' : v)}
              className={cn(
                'rounded-full px-4 py-1.5 text-sm font-bold capitalize',
                view === v ? 'bg-bosque text-white' : '',
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {orders.isPending ? (
        <Skeleton className="h-96" />
      ) : orders.isError ? (
        <Alert tone="error">{errorMessage(orders.error)}</Alert>
      ) : orders.data.length === 0 ? (
        <EmptyState title="No hay pedidos con esos filtros">Cambia el estado o la búsqueda.</EmptyState>
      ) : view === 'tablero' ? (
        <div className="scroll-x -mx-2 flex gap-4 px-2 pb-4">
          {STATUS_FLOW.map((s) => {
            const col = orders.data.filter((o) => o.status === s)
            return (
              <section key={s} className="w-64 shrink-0" aria-label={ORDER_STATUS_LABEL[s]}>
                <h2 className="mb-2 flex items-center justify-between border-b-4 border-bosque pb-1 text-xl">
                  {ORDER_STATUS_LABEL[s]} <span className="num text-base">{col.length}</span>
                </h2>
                <ul className="space-y-2">
                  {col.map((o) => (
                    <li key={o.code}>
                      <Link to={`/admin/pedidos/${o.code}`} className="card block p-3 hover:border-bosque">
                        <p className="condensed text-xl font-extrabold">{o.code}</p>
                        <p className="text-sm">{o.address.fullName}</p>
                        <p className="text-sm text-bosque/70">{o.address.city}</p>
                        <p className="num mt-1 font-bold">{formatCOP(o.total)}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      ) : (
        <div className="scroll-x card">
          <table className="table-base">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Ciudad</th>
                <th>Origen</th>
                <th>Estado</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.data.map((o) => (
                <tr key={o.code} className="hover:bg-menta/40">
                  <td>
                    <Link
                      to={`/admin/pedidos/${o.code}`}
                      className="font-bold underline-offset-4 hover:underline"
                    >
                      {o.code}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap">{formatDateTime(o.createdAt)}</td>
                  <td>{o.address.fullName}</td>
                  <td>{o.address.city}</td>
                  <td>{o.source === 'MANUAL' ? 'Manual' : 'Web'}</td>
                  <td>
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="num text-right font-bold">{formatCOP(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

const PAYMENT_OPTIONS = ['Transferencia', 'Nequi', 'Daviplata', 'Contra entrega', 'Efectivo']

export function OrderAdminPage() {
  const { codigo = '' } = useParams()
  const order = useQuery({
    queryKey: ['admin', 'orders', 'detail', codigo],
    queryFn: () => adminApi.order(codigo),
  })
  if (order.isPending) return <PageLoader />
  if (order.isError) return <Alert tone="error">{errorMessage(order.error)}</Alert>
  return <OrderAdmin key={order.data.code + order.data.history.length} order={order.data} />
}

function OrderAdmin({ order: o }: { order: Order }) {
  const [paymentMethod, setPayment] = useState(o.paymentMethod ?? '')
  const [carrier, setCarrier] = useState(o.carrier ?? '')
  const [trackingNumber, setTracking] = useState(o.trackingNumber ?? '')
  const [internalNote, setNote] = useState(o.internalNote ?? '')
  const [confirmCancel, setConfirmCancel] = useState(false)
  const save = useSave(
    (patch: Parameters<typeof adminApi.updateOrder>[1]) => adminApi.updateOrder(o.code, patch),
    {
      success: 'Pedido actualizado',
      invalidate: [['admin']],
    },
  )
  const next = NEXT_STATUS[o.status]
  const phone = `57${o.address.phone}`
  const chat = waLink(
    `Hola ${o.address.fullName.split(' ')[0]}, te escribimos de Healthy Dose por tu pedido ${o.code}.`,
    phone,
  )
  const move = (status: OrderStatus, note?: string) =>
    save.mutate({ status, paymentMethod, carrier, trackingNumber, internalNote, note })

  return (
    <div>
      <Link to="/admin/pedidos" className="link text-sm">
        Pedidos
      </Link>
      <AdminHeader
        title={`Pedido ${o.code}`}
        intro={`${o.source === 'MANUAL' ? 'Pedido manual' : 'Pedido web'} · ${formatDateTime(o.createdAt)}`}
        actions={
          <>
            <StatusBadge status={o.status} />
            <Button asChild variant="whatsapp" size="sm">
              <a href={chat} target="_blank" rel="noopener noreferrer">
                <WhatsAppIcon className="h-4 w-4" />
                Abrir chat del cliente
              </a>
            </Button>
          </>
        }
      />
      <MutationError error={save.error} />

      <div className="grid gap-10 xl:grid-cols-[1fr_22rem]">
        <div>
          <OrderDetail order={o} />
          <AdminSection title="Historial">
            <ol className="space-y-2">
              {o.history.map((h, i) => (
                <li key={i} className="flex flex-wrap gap-x-3 border-b border-line pb-2 text-sm">
                  <StatusBadge status={h.status} />
                  <span>{formatDateTime(h.at)}</span>
                  <span className="text-bosque/70">por {h.by}</span>
                  {h.note && <span>· {h.note}</span>}
                </li>
              ))}
            </ol>
          </AdminSection>
        </div>

        <aside className="space-y-6">
          <section className="space-y-3">
            <h2 className="text-2xl">Pago y envío</h2>
            <Field label="Forma de pago acordada">
              {(a) => (
                <>
                  <Input
                    {...a}
                    value={paymentMethod}
                    onChange={(e) => setPayment(e.target.value)}
                    list="payments"
                  />
                  <datalist id="payments">
                    {PAYMENT_OPTIONS.map((p) => (
                      <option key={p} value={p} />
                    ))}
                  </datalist>
                </>
              )}
            </Field>
            <Field label="Transportadora">
              {(a) => <Input {...a} value={carrier} onChange={(e) => setCarrier(e.target.value)} />}
            </Field>
            <Field label="Número de guía">
              {(a) => <Input {...a} value={trackingNumber} onChange={(e) => setTracking(e.target.value)} />}
            </Field>
            <Field label="Nota interna" hint="Solo la ve el equipo.">
              {(a) => (
                <Textarea {...a} value={internalNote} onChange={(e) => setNote(e.target.value)} rows={3} />
              )}
            </Field>
            <Button
              variant="outline"
              onClick={() => save.mutate({ paymentMethod, carrier, trackingNumber, internalNote })}
              loading={save.isPending && !save.variables?.status}
            >
              Guardar datos
            </Button>
          </section>

          {next.length > 0 && (
            <section className="space-y-2 border-t-4 border-bosque pt-4">
              <h2 className="text-2xl">Cambiar estado</h2>
              {next
                .filter((s) => s !== 'CANCELADO')
                .map((s) => (
                  <Button
                    key={s}
                    className="w-full"
                    onClick={() => move(s)}
                    loading={save.isPending && save.variables?.status === s}
                  >
                    Marcar como {ORDER_STATUS_LABEL[s].toLowerCase()}
                  </Button>
                ))}
              {next.includes('CANCELADO') && (
                <Button variant="ghost" className="w-full text-alerta" onClick={() => setConfirmCancel(true)}>
                  Cancelar pedido
                </Button>
              )}
              {next.includes('DESPACHADO') && (
                <p className="text-sm text-bosque/70">
                  Para despachar, guarda primero transportadora y guía.
                </p>
              )}
            </section>
          )}
        </aside>
      </div>

      <CancelDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        onConfirm={(reason) => move('CANCELADO', reason)}
      />
    </div>
  )
}

function CancelDialog({
  open,
  onOpenChange,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onConfirm: (reason: string) => void
}) {
  const [reason, setReason] = useState('')
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="¿Cancelar el pedido?"
      description="Las unidades vuelven al inventario. No se puede deshacer."
      size="sm"
      footer={
        <Button
          variant="danger"
          disabled={!reason.trim()}
          onClick={() => {
            onConfirm(reason.trim())
            onOpenChange(false)
          }}
        >
          Cancelar pedido
        </Button>
      }
    >
      <Field label="Motivo">
        {(a) => (
          <Input
            {...a}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Ej.: el cliente desistió"
          />
        )}
      </Field>
    </Modal>
  )
}

/* ---------- Pedido manual ---------- */
type AddrIn = z.input<typeof addressSchema>
type AddrOut = z.output<typeof addressSchema>

export function ManualOrderPage() {
  const navigate = useNavigate()
  const products = useQuery({ queryKey: ['admin', 'products'], queryFn: adminApi.products })
  const zones = useZones()
  const { settings } = useSettings()
  const [lines, setLines] = useState<{ variantId: string; quantity: number }[]>([])
  const [pick, setPick] = useState('')
  const [shippingOverride, setShippingOverride] = useState<string | null>(null)
  const [discount, setDiscount] = useState('')
  const [paymentMethod, setPayment] = useState('')
  const [status, setStatus] = useState<ManualOrder['status']>('CONFIRMADO')
  const [note, setNote] = useState('')
  const f = useForm<AddrIn, unknown, AddrOut>({
    resolver: zodResolver(addressSchema),
    defaultValues: { fullName: '', phone: '', department: '', city: '', address: '' },
  })
  const e = f.formState.errors
  const create = useSave(adminApi.createOrder, {
    success: 'Pedido creado',
    invalidate: [['admin'], ['products']],
    onSuccess: (o) => navigate(`/admin/pedidos/${o.code}`),
  })

  const variants = useMemo(
    () =>
      (products.data ?? []).flatMap((p) =>
        p.variants.map((v) => ({
          id: v.id,
          label: `${p.name} · ${variantLabel(v)}`,
          price: v.price,
          stock: v.stock,
          active: p.active,
        })),
      ),
    [products.data],
  )
  const subtotal = lines.reduce(
    (s, l) => s + (variants.find((v) => v.id === l.variantId)?.price ?? 0) * l.quantity,
    0,
  )
  const [dep, city] = useWatch({ control: f.control, name: ['department', 'city'] })
  const zone = shippingZoneFor(zones.data ?? [], dep, city)
  const auto = computeTotals({
    subtotal,
    zone,
    discount: toInt(discount),
    freeShippingFrom: settings.freeShippingFrom,
  })
  const shipping = shippingOverride !== null ? toInt(shippingOverride) : (auto.shipping ?? 0)
  const total = subtotal - Math.min(toInt(discount), subtotal) + shipping

  const submit = f.handleSubmit((address) =>
    create.mutate({
      lines,
      address,
      shipping,
      discount: toInt(discount),
      paymentMethod,
      status,
      internalNote: note,
    }),
  )

  return (
    <div>
      <Link to="/admin/pedidos" className="link text-sm">
        Pedidos
      </Link>
      <AdminHeader
        title="Pedido manual"
        intro="Para ventas que llegan por WhatsApp sin pasar por la web. Reserva el stock igual que un pedido web."
      />
      <MutationError error={create.error} />
      <form onSubmit={submit} noValidate className="grid gap-10 xl:grid-cols-[1fr_24rem]">
        <div className="space-y-8">
          <AdminSection title="Productos">
            <div className="flex flex-wrap gap-2">
              <label htmlFor="pick" className="sr-only">
                Producto
              </label>
              <NativeSelect
                id="pick"
                value={pick}
                onChange={(ev) => setPick(ev.target.value)}
                className="min-w-72 flex-1"
              >
                <option value="">Elige un producto</option>
                {variants
                  .filter((v) => v.active && v.stock > 0 && !lines.some((l) => l.variantId === v.id))
                  .map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label} — {formatCOP(v.price)} ({v.stock} u.)
                    </option>
                  ))}
              </NativeSelect>
              <Button
                type="button"
                variant="outline"
                disabled={!pick}
                onClick={() => {
                  setLines((l) => [...l, { variantId: pick, quantity: 1 }])
                  setPick('')
                }}
              >
                Agregar
              </Button>
            </div>
            {lines.length > 0 && (
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {lines.map((l) => {
                  const v = variants.find((x) => x.id === l.variantId)!
                  return (
                    <li key={l.variantId} className="flex flex-wrap items-center gap-3 py-3">
                      <span className="min-w-48 flex-1">{v.label}</span>
                      <QuantityStepper
                        size="sm"
                        value={l.quantity}
                        max={v.stock}
                        onChange={(n) =>
                          setLines((all) =>
                            all.map((x) => (x.variantId === l.variantId ? { ...x, quantity: n } : x)),
                          )
                        }
                        label={`Cantidad de ${v.label}`}
                      />
                      <span className="num w-28 text-right font-bold">{formatCOP(v.price * l.quantity)}</span>
                      <button
                        type="button"
                        onClick={() => setLines((all) => all.filter((x) => x.variantId !== l.variantId))}
                        aria-label={`Quitar ${v.label}`}
                        className="rounded-full p-2 hover:bg-alerta-soft"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </AdminSection>

          <AdminSection title="Cliente y envío">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre y apellido" error={e.fullName?.message}>
                {(a) => <Input {...a} {...f.register('fullName')} />}
              </Field>
              <Field label="Celular" error={e.phone?.message}>
                {(a) => <Input {...a} {...f.register('phone')} inputMode="tel" />}
              </Field>
              <Field label="Departamento" error={e.department?.message}>
                {(a) => (
                  <NativeSelect {...a} {...f.register('department')}>
                    <option value="">Elige el departamento</option>
                    {DEPARTMENTS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </NativeSelect>
                )}
              </Field>
              <Field label="Ciudad" error={e.city?.message}>
                {(a) => <Input {...a} {...f.register('city')} />}
              </Field>
              <Field label="Dirección" error={e.address?.message} className="sm:col-span-2">
                {(a) => <Input {...a} {...f.register('address')} />}
              </Field>
              <Field label="Barrio" hint="Opcional">
                {(a) => <Input {...a} {...f.register('neighborhood')} />}
              </Field>
              <Field label="Correo" hint="Opcional" error={e.email?.message}>
                {(a) => <Input {...a} {...f.register('email')} type="email" />}
              </Field>
            </div>
          </AdminSection>
        </div>

        <aside className="space-y-4">
          <Field
            label="Envío"
            hint={
              zone
                ? `Tarifa de ${zone.city ?? zone.department}: ${formatCOP(zone.price)}`
                : 'Sin tarifa para ese destino: escríbela.'
            }
          >
            {(a) => (
              <Input
                {...a}
                inputMode="numeric"
                value={shippingOverride ?? String(auto.shipping ?? 0)}
                onChange={(ev) => setShippingOverride(ev.target.value)}
              />
            )}
          </Field>
          <Field label="Descuento en pesos" hint="Opcional">
            {(a) => (
              <Input
                {...a}
                inputMode="numeric"
                value={discount}
                onChange={(ev) => setDiscount(ev.target.value)}
              />
            )}
          </Field>
          <Field label="Forma de pago acordada" hint="Opcional">
            {(a) => <Input {...a} value={paymentMethod} onChange={(ev) => setPayment(ev.target.value)} />}
          </Field>
          <Field label="Estado inicial">
            {(a) => (
              <NativeSelect
                {...a}
                value={status}
                onChange={(ev) => setStatus(ev.target.value as ManualOrder['status'])}
              >
                <option value="CONFIRMADO">Confirmado</option>
                <option value="ENVIADO_WHATSAPP">Por confirmar</option>
              </NativeSelect>
            )}
          </Field>
          <Field label="Nota interna" hint="Opcional">
            {(a) => <Textarea {...a} rows={2} value={note} onChange={(ev) => setNote(ev.target.value)} />}
          </Field>
          <DoseLabel title="Total">
            <DoseRow label="Subtotal" value={formatCOP(subtotal)} thick />
            <DoseRow label="Descuento" value={`-${formatCOP(Math.min(toInt(discount), subtotal))}`} />
            <DoseRow label="Envío" value={formatCOP(shipping)} />
            <DoseRow
              label="Total"
              value={<span className="condensed text-3xl">{formatCOP(total)}</span>}
              strong
              thick
            />
          </DoseLabel>
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={!lines.length}
            loading={create.isPending}
          >
            Crear pedido
          </Button>
          {normalize(dep ?? '') === '' && (
            <p className="text-sm text-bosque/70">El envío se calcula al elegir departamento y ciudad.</p>
          )}
        </aside>
      </form>
    </div>
  )
}
