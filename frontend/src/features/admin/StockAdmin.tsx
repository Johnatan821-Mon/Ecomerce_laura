import { useQuery } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Search, Trash2 } from 'lucide-react'
import { Fragment, useState } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '@/api/admin'
import { Button } from '@/components/ui/button'
import { Badge, Skeleton } from '@/components/ui/feedback'
import { Field, Input, NativeSelect, Switch } from '@/components/ui/form'
import { Modal, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/overlay'
import { StatusBadge } from '@/features/orders/OrderView'
import { useCategories, useGoals } from '@/hooks/queries'
import type { Category, Customer, Goal, InventoryRow } from '@/types'
import { variantLabel } from '@/utils/catalog'
import { cn } from '@/utils/cn'
import { formatDate, formatDateTime, fromInputDate } from '@/utils/dates'
import { formatCOP, formatPhone, normalize } from '@/utils/format'
import { slugify, useIsAdmin, useSave } from './helpers'
import { AdminHeader, AdminSection, MutationError, ReadOnlyNote } from './ui'

/* ---------- Inventario ---------- */
const REASONS = [
  'Compra a proveedor',
  'Ajuste por conteo',
  'Devolución de cliente',
  'Producto dañado',
  'Producto vencido',
  'Otro',
]

function AdjustDialog({ row, onClose }: { row: InventoryRow; onClose: () => void }) {
  const [direction, setDirection] = useState<'in' | 'out'>('in')
  const [qty, setQty] = useState('')
  const [reason, setReason] = useState(REASONS[0])
  const [other, setOther] = useState('')
  const [lot, setLot] = useState('')
  const [expires, setExpires] = useState('')
  const save = useSave(adminApi.adjust, {
    success: 'Inventario actualizado',
    invalidate: [['admin'], ['products'], ['product']],
    onSuccess: onClose,
  })
  const n = Number(qty)
  const valid =
    Number.isInteger(n) &&
    n > 0 &&
    (reason !== 'Otro' || other.trim()) &&
    (direction === 'out' || !lot || expires)
  return (
    <Modal
      open
      onOpenChange={(o) => !o && onClose()}
      title="Ajustar inventario"
      description={`${row.productName} · ${variantLabel(row.variant)} · hoy ${row.variant.stock} u.`}
      footer={
        <Button
          disabled={!valid}
          loading={save.isPending}
          onClick={() =>
            save.mutate({
              variantId: row.variant.id,
              delta: direction === 'in' ? n : -n,
              reason: reason === 'Otro' ? other.trim() : reason,
              lot:
                direction === 'in' && lot.trim()
                  ? { code: lot.trim(), expiresAt: fromInputDate(expires, true) }
                  : undefined,
            })
          }
        >
          Guardar ajuste
        </Button>
      }
    >
      <MutationError error={save.error} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div
          className="flex rounded-full border-2 border-bosque p-0.5 sm:col-span-2"
          role="group"
          aria-label="Tipo de ajuste"
        >
          {(
            [
              ['in', 'Entrada'],
              ['out', 'Salida'],
            ] as const
          ).map(([k, l]) => (
            <button
              key={k}
              type="button"
              aria-pressed={direction === k}
              onClick={() => setDirection(k)}
              className={cn(
                'flex-1 rounded-full py-1.5 font-bold',
                direction === k && 'bg-bosque text-white',
              )}
            >
              {l}
            </button>
          ))}
        </div>
        <Field label="Unidades">
          {(a) => (
            <Input
              {...a}
              inputMode="numeric"
              value={qty}
              onChange={(e) => setQty(e.target.value.replace(/\D/g, ''))}
            />
          )}
        </Field>
        <Field label="Motivo">
          {(a) => (
            <NativeSelect {...a} value={reason} onChange={(e) => setReason(e.target.value)}>
              {REASONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </NativeSelect>
          )}
        </Field>
        {reason === 'Otro' && (
          <Field label="¿Cuál?" className="sm:col-span-2">
            {(a) => <Input {...a} value={other} onChange={(e) => setOther(e.target.value)} />}
          </Field>
        )}
        {direction === 'in' && (
          <>
            <Field label="Lote" hint="Opcional">
              {(a) => <Input {...a} value={lot} onChange={(e) => setLot(e.target.value.toUpperCase())} />}
            </Field>
            <Field label="Vence" hint={lot ? 'Obligatorio con lote' : 'Opcional'}>
              {(a) => (
                <Input {...a} type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
              )}
            </Field>
          </>
        )}
      </div>
      {direction === 'out' && (
        <p className="hint">Las salidas descuentan primero del lote que vence antes.</p>
      )}
    </Modal>
  )
}

export function InventoryPage() {
  const inv = useQuery({ queryKey: ['admin', 'inventory'], queryFn: adminApi.inventory })
  const moves = useQuery({ queryKey: ['admin', 'movements'], queryFn: adminApi.movements })
  const [q, setQ] = useState('')
  const [low, setLow] = useState(false)
  const [adjusting, setAdjusting] = useState<InventoryRow | null>(null)
  const rows = (inv.data ?? []).filter(
    (r) =>
      (!q ||
        normalize(`${r.productName} ${r.variant.sku} ${variantLabel(r.variant)}`).includes(normalize(q))) &&
      (!low || r.variant.stock <= 5),
  )
  return (
    <div>
      <AdminHeader
        title="Inventario"
        intro="Stock por presentación, lotes con fecha de vencimiento e historial de movimientos."
      />
      <Tabs defaultValue="stock">
        <TabsList>
          <TabsTrigger value="stock">Stock</TabsTrigger>
          <TabsTrigger value="movimientos">Movimientos</TabsTrigger>
        </TabsList>
        <TabsContent value="stock" className="pt-6">
          <div className="mb-4 flex flex-wrap items-center gap-4">
            <div className="relative min-w-60 flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-bosque/50"
                aria-hidden
              />
              <Input
                aria-label="Buscar en inventario"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Producto o SKU"
                className="rounded-full pl-12"
              />
            </div>
            <label className="flex items-center gap-2">
              <Switch checked={low} onCheckedChange={setLow} />5 unidades o menos
            </label>
          </div>
          {inv.isPending ? (
            <Skeleton className="h-96" />
          ) : (
            <div className="scroll-x card">
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>SKU</th>
                    <th>Lotes</th>
                    <th className="text-right">Stock</th>
                    <th>
                      <span className="sr-only">Acciones</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const lots = [...r.variant.lots]
                      .filter((l) => l.quantity > 0)
                      .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt))
                    return (
                      <tr key={r.variant.id}>
                        <td>
                          <Link to={`/admin/productos/${r.productId}`} className="font-bold hover:underline">
                            {r.productName}
                          </Link>
                          <p className="text-xs text-bosque/70">{variantLabel(r.variant)}</p>
                        </td>
                        <td className="num">{r.variant.sku}</td>
                        <td className="text-sm">
                          {lots.length === 0
                            ? '—'
                            : lots.map((l) => (
                                <span
                                  key={l.id}
                                  className={cn(
                                    'block',
                                    new Date(l.expiresAt).getTime() < Date.now() + 60 * 86_400_000 &&
                                      'font-bold text-alerta',
                                  )}
                                >
                                  {l.code}: {l.quantity} u. · vence {formatDate(l.expiresAt)}
                                </span>
                              ))}
                        </td>
                        <td
                          className={cn('num text-right font-bold', r.variant.stock === 0 && 'text-alerta')}
                        >
                          {r.variant.stock}
                        </td>
                        <td className="text-right">
                          <Button size="sm" variant="outline" onClick={() => setAdjusting(r)}>
                            Ajustar
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
        <TabsContent value="movimientos" className="pt-6">
          {moves.data?.length === 0 ? (
            <p className="text-bosque/70">
              Aún no hay movimientos. Se registran con cada pedido y cada ajuste.
            </p>
          ) : (
            <div className="scroll-x card">
              <table className="table-base">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Producto</th>
                    <th className="text-right">Unidades</th>
                    <th>Motivo</th>
                    <th>Por</th>
                  </tr>
                </thead>
                <tbody>
                  {moves.data?.map((m) => (
                    <tr key={m.id}>
                      <td className="whitespace-nowrap">{formatDateTime(m.at)}</td>
                      <td>
                        {m.productName} <span className="text-xs text-bosque/70">{m.variantLabel}</span>
                      </td>
                      <td
                        className={cn(
                          'num flex items-center justify-end gap-1 font-bold',
                          m.delta < 0 ? 'text-alerta' : 'text-whatsapp-dark',
                        )}
                      >
                        {m.delta < 0 ? (
                          <ArrowDown className="h-4 w-4" aria-hidden />
                        ) : (
                          <ArrowUp className="h-4 w-4" aria-hidden />
                        )}
                        {m.delta > 0 ? `+${m.delta}` : m.delta}
                      </td>
                      <td>
                        {m.reason}
                        {m.lotCode && ` · lote ${m.lotCode}`}
                      </td>
                      <td>{m.by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      </Tabs>
      {adjusting && <AdjustDialog row={adjusting} onClose={() => setAdjusting(null)} />}
    </div>
  )
}

/* ---------- Categorías y objetivos ---------- */
function ListEditor<T extends Category | Goal>({
  title,
  initial,
  make,
  onSave,
  saving,
  error,
  extra,
}: {
  title: string
  initial: T[]
  make: (order: number) => T
  onSave: (l: T[]) => void
  saving: boolean
  error: unknown
  extra?: (item: T, update: (p: Partial<T>) => void) => React.ReactNode
}) {
  const isAdmin = useIsAdmin()
  const [items, setItems] = useState(() => [...initial].sort((a, b) => a.order - b.order))
  const update = (i: number, p: Partial<T>) =>
    setItems((l) => l.map((x, n) => (n === i ? { ...x, ...p } : x)))
  const move = (i: number, d: number) =>
    setItems((l) => {
      const next = [...l]
      const [x] = next.splice(i, 1)
      next.splice(i + d, 0, x)
      return next.map((it, n) => ({ ...it, order: n + 1 }))
    })
  return (
    <AdminSection
      title={title}
      actions={
        isAdmin && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setItems((l) => [...l, make(l.length + 1)])}>
              Agregar
            </Button>
            <Button size="sm" onClick={() => onSave(items)} loading={saving}>
              Guardar {title.toLowerCase()}
            </Button>
          </div>
        )
      }
    >
      <MutationError error={error} />
      <fieldset disabled={!isAdmin}>
        <ul className="divide-y divide-line border-y border-line">
          {items.map((it, i) => (
            <li key={it.id || i} className="flex flex-wrap items-center gap-3 py-3">
              <div className="flex flex-col">
                <button
                  type="button"
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  aria-label={`Subir ${it.name}`}
                  className="rounded p-0.5 disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === items.length - 1}
                  aria-label={`Bajar ${it.name}`}
                  className="rounded p-0.5 disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden />
                </button>
              </div>
              <Input
                aria-label="Nombre"
                value={it.name}
                onChange={(e) =>
                  update(i, {
                    name: e.target.value,
                    ...(it.id ? {} : { slug: slugify(e.target.value) }),
                  } as Partial<T>)
                }
                className="h-10 min-w-48 flex-1"
              />
              <Input
                aria-label="URL"
                value={it.slug}
                onChange={(e) => update(i, { slug: slugify(e.target.value) } as Partial<T>)}
                className="h-10 w-48"
              />
              {extra?.(it, (p) => update(i, p))}
              <button
                type="button"
                onClick={() => setItems((l) => l.filter((_, n) => n !== i))}
                aria-label={`Quitar ${it.name}`}
                className="rounded-full p-2 hover:bg-alerta-soft"
              >
                <Trash2 className="h-4 w-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </fieldset>
    </AdminSection>
  )
}

export function CategoriesPage() {
  const cats = useCategories()
  const goals = useGoals()
  const isAdmin = useIsAdmin()
  const saveCats = useSave(adminApi.saveCategories, {
    success: 'Categorías guardadas',
    invalidate: [['categories'], ['admin']],
  })
  const saveGoals = useSave(adminApi.saveGoals, {
    success: 'Objetivos guardados',
    invalidate: [['goals'], ['admin']],
  })
  return (
    <div>
      <AdminHeader
        title="Categorías y objetivos"
        intro="El orden de la lista es el orden en la tienda. Cambiar la URL rompe los enlaces que ya se compartieron."
      />
      {!isAdmin && <ReadOnlyNote />}
      {cats.data && (
        <ListEditor<Category>
          title="Categorías"
          initial={cats.data}
          make={(order) => ({ id: '', name: '', slug: '', order, requiresInvima: false })}
          onSave={(l) => saveCats.mutate(l)}
          saving={saveCats.isPending}
          error={saveCats.error}
          extra={(c, upd) => (
            <label className="flex items-center gap-2 text-sm">
              <Switch checked={c.requiresInvima} onCheckedChange={(v) => upd({ requiresInvima: v })} />
              Exige INVIMA
            </label>
          )}
        />
      )}
      {goals.data && (
        <ListEditor<Goal>
          title="Objetivos"
          initial={goals.data}
          make={(order) => ({ id: '', name: '', slug: '', order })}
          onSave={(l) => saveGoals.mutate(l)}
          saving={saveGoals.isPending}
          error={saveGoals.error}
        />
      )}
    </div>
  )
}

/* ---------- Clientes ---------- */
function CustomerOrders({ c }: { c: Customer }) {
  const orders = useQuery({
    queryKey: ['admin', 'orders', 'customer', c.id],
    queryFn: () => adminApi.orders({ q: c.phone ?? c.email }),
  })
  if (orders.isPending) return <Skeleton className="h-16" />
  const list = (orders.data ?? []).filter((o) =>
    c.guest ? !o.userId && o.address.phone === c.phone : o.userId === c.id,
  )
  if (!list.length) return <p className="text-sm text-bosque/70">Sin pedidos.</p>
  return (
    <ul className="space-y-1">
      {list.map((o) => (
        <li key={o.code} className="flex flex-wrap items-center gap-3 text-sm">
          <Link to={`/admin/pedidos/${o.code}`} className="font-bold hover:underline">
            {o.code}
          </Link>
          <span>{formatDate(o.createdAt)}</span>
          <StatusBadge status={o.status} />
          <span className="num">{formatCOP(o.total)}</span>
        </li>
      ))}
    </ul>
  )
}

export function CustomersPage() {
  const list = useQuery({ queryKey: ['admin', 'customers'], queryFn: adminApi.customers })
  const isAdmin = useIsAdmin()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const toggle = useSave((v: { id: string; active: boolean }) => adminApi.setCustomerActive(v.id, v.active), {
    success: 'Cliente actualizado',
    invalidate: [['admin', 'customers']],
  })
  const rows = (list.data ?? []).filter(
    (c) => !q || normalize(`${c.name} ${c.email} ${c.phone ?? ''}`).includes(normalize(q)),
  )
  return (
    <div>
      <AdminHeader
        title="Clientes"
        intro="Clientes con cuenta y compradores sin cuenta agrupados por celular. Ventas sin contar pedidos cancelados, vencidos o por confirmar."
      />
      <MutationError error={toggle.error} />
      <Input
        aria-label="Buscar clientes"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Nombre, correo o celular"
        className="mb-4 max-w-md rounded-full"
      />
      {list.isPending ? (
        <Skeleton className="h-96" />
      ) : (
        <div className="scroll-x card">
          <table className="table-base">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Contacto</th>
                <th>Tipo</th>
                <th className="text-right">Pedidos</th>
                <th className="text-right">Compras</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <Fragment key={c.id}>
                  <tr>
                    <td>
                      <button
                        type="button"
                        className="font-bold hover:underline"
                        aria-expanded={open === c.id}
                        onClick={() => setOpen(open === c.id ? null : c.id)}
                      >
                        {c.name}
                      </button>
                    </td>
                    <td className="text-sm">
                      {c.email && <span className="block">{c.email}</span>}
                      {c.phone && formatPhone(c.phone)}
                    </td>
                    <td>
                      {c.guest ? (
                        <Badge tone="neutral">Sin cuenta</Badge>
                      ) : (
                        <Badge tone="cobalto">Con cuenta</Badge>
                      )}
                    </td>
                    <td className="num text-right">{c.ordersCount}</td>
                    <td className="num text-right font-bold">{formatCOP(c.totalSpent)}</td>
                    <td>
                      {c.guest ? (
                        '—'
                      ) : (
                        <label className="flex items-center gap-2 text-sm">
                          <Switch
                            checked={c.active}
                            disabled={!isAdmin}
                            onCheckedChange={(v) => toggle.mutate({ id: c.id, active: v })}
                            aria-label={`Cuenta de ${c.name} activa`}
                          />
                          {c.active ? 'Activa' : 'Inactiva'}
                        </label>
                      )}
                    </td>
                  </tr>
                  {open === c.id && (
                    <tr>
                      <td colSpan={6} className="bg-menta/30">
                        <CustomerOrders c={c} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
