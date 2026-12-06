import { useQuery } from '@tanstack/react-query'
import { Download, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { adminApi } from '@/api/admin'
import { Button } from '@/components/ui/button'
import { Badge, PageLoader, Skeleton } from '@/components/ui/feedback'
import { Field, Input, NativeSelect, Switch, Textarea } from '@/components/ui/form'
import { Modal, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/overlay'
import { useSettings, useZones } from '@/hooks/queries'
import { useAuth } from '@/store/auth'
import type { Coupon, Settings, ShippingZone, SiteContent } from '@/types'
import { variantLabel } from '@/utils/catalog'
import { DEPARTMENTS } from '@/utils/colombia'
import { ORDER_STATUS_LABEL } from '@/utils/constants'
import { downloadCsv } from '@/utils/csv'
import { dayjs, formatDate, formatDateTime, fromInputDate, toInputDate } from '@/utils/dates'
import { formatCOP } from '@/utils/format'
import { countsAsSale } from '@/utils/orders'
import { toInt, useSave } from './helpers'
import { AdminHeader, AdminSection, MutationError } from './ui'

const tmpId = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

/* ---------- Contenido ---------- */
function ContentEditor({ initial }: { initial: SiteContent }) {
  const [c, setC] = useState(initial)
  const save = useSave(adminApi.saveContent, {
    success: 'Contenido publicado',
    invalidate: [['content'], ['legal'], ['admin', 'content']],
  })
  const set = <K extends keyof SiteContent>(k: K, v: SiteContent[K]) => setC((x) => ({ ...x, [k]: v }))
  const sectionLabels: Record<keyof SiteContent['sections'], string> = {
    bestSellers: 'Más vendidos',
    newArrivals: 'Novedades',
    goals: 'Comprar por objetivo',
    reviews: 'Opiniones de clientes',
  }
  return (
    <div>
      <AdminHeader
        title="Contenido"
        intro="Lo que se ve en el inicio y en las páginas legales. Los cambios se publican al guardar."
        actions={
          <Button onClick={() => save.mutate(c)} loading={save.isPending}>
            Publicar cambios
          </Button>
        }
      />
      <MutationError error={save.error} />
      <Tabs defaultValue="inicio">
        <TabsList>
          <TabsTrigger value="inicio">Inicio</TabsTrigger>
          <TabsTrigger value="faq">Preguntas frecuentes</TabsTrigger>
          <TabsTrigger value="legal">Páginas legales</TabsTrigger>
        </TabsList>

        <TabsContent value="inicio" className="pt-6">
          <AdminSection
            title="Banners del inicio"
            actions={
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  set('banners', [
                    ...c.banners,
                    { id: tmpId('b'), title: '', text: '', ctaLabel: 'Ver tienda', ctaHref: '/tienda' },
                  ])
                }
              >
                Agregar banner
              </Button>
            }
          >
            <div className="space-y-4">
              {c.banners.map((b, i) => {
                const upd = (p: Partial<typeof b>) =>
                  set(
                    'banners',
                    c.banners.map((x, n) => (n === i ? { ...x, ...p } : x)),
                  )
                return (
                  <fieldset key={b.id} className="card grid gap-3 p-4 sm:grid-cols-2">
                    <legend className="sr-only">Banner {i + 1}</legend>
                    <Field label="Título">
                      {(a) => (
                        <Input {...a} value={b.title} onChange={(e) => upd({ title: e.target.value })} />
                      )}
                    </Field>
                    <Field label="Texto">
                      {(a) => <Input {...a} value={b.text} onChange={(e) => upd({ text: e.target.value })} />}
                    </Field>
                    <Field label="Texto del botón">
                      {(a) => (
                        <Input
                          {...a}
                          value={b.ctaLabel}
                          onChange={(e) => upd({ ctaLabel: e.target.value })}
                        />
                      )}
                    </Field>
                    <Field label="Enlace del botón" hint="Ruta de la tienda, por ejemplo /tienda/proteinas">
                      {(a) => (
                        <Input {...a} value={b.ctaHref} onChange={(e) => upd({ ctaHref: e.target.value })} />
                      )}
                    </Field>
                    <div className="sm:col-span-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          set(
                            'banners',
                            c.banners.filter((_, n) => n !== i),
                          )
                        }
                      >
                        <Trash2 className="h-4 w-4" aria-hidden /> Quitar banner
                      </Button>
                    </div>
                  </fieldset>
                )
              })}
            </div>
          </AdminSection>

          <AdminSection title="Promoción">
            {c.promo ? (
              <fieldset className="card grid gap-3 p-4 sm:grid-cols-2">
                <legend className="sr-only">Promoción</legend>
                <label className="flex items-center gap-2 sm:col-span-2">
                  <Switch
                    checked={c.promo.active}
                    onCheckedChange={(v) => set('promo', { ...c.promo!, active: v })}
                  />
                  Mostrar la promoción en sus fechas
                </label>
                <Field label="Título">
                  {(a) => (
                    <Input
                      {...a}
                      value={c.promo!.title}
                      onChange={(e) => set('promo', { ...c.promo!, title: e.target.value })}
                    />
                  )}
                </Field>
                <Field label="Enlace">
                  {(a) => (
                    <Input
                      {...a}
                      value={c.promo!.href}
                      onChange={(e) => set('promo', { ...c.promo!, href: e.target.value })}
                    />
                  )}
                </Field>
                <Field label="Texto" className="sm:col-span-2">
                  {(a) => (
                    <Input
                      {...a}
                      value={c.promo!.text}
                      onChange={(e) => set('promo', { ...c.promo!, text: e.target.value })}
                    />
                  )}
                </Field>
                <Field label="Desde">
                  {(a) => (
                    <Input
                      {...a}
                      type="date"
                      value={toInputDate(c.promo!.startsAt)}
                      onChange={(e) =>
                        e.target.value &&
                        set('promo', { ...c.promo!, startsAt: fromInputDate(e.target.value) })
                      }
                    />
                  )}
                </Field>
                <Field label="Hasta">
                  {(a) => (
                    <Input
                      {...a}
                      type="date"
                      value={toInputDate(c.promo!.endsAt)}
                      onChange={(e) =>
                        e.target.value &&
                        set('promo', { ...c.promo!, endsAt: fromInputDate(e.target.value, true) })
                      }
                    />
                  )}
                </Field>
                <div className="sm:col-span-2">
                  <Button size="sm" variant="ghost" onClick={() => set('promo', null)}>
                    <Trash2 className="h-4 w-4" aria-hidden /> Quitar promoción
                  </Button>
                </div>
              </fieldset>
            ) : (
              <Button
                variant="outline"
                onClick={() =>
                  set('promo', {
                    title: '',
                    text: '',
                    href: '/tienda',
                    active: false,
                    startsAt: new Date().toISOString(),
                    endsAt: dayjs().add(7, 'day').endOf('day').toISOString(),
                  })
                }
              >
                Crear promoción
              </Button>
            )}
          </AdminSection>

          <AdminSection title="Secciones del inicio">
            <ul className="grid gap-3 sm:grid-cols-2">
              {(Object.keys(sectionLabels) as (keyof SiteContent['sections'])[]).map((k) => (
                <li key={k}>
                  <label className="flex items-center gap-2">
                    <Switch
                      checked={c.sections[k]}
                      onCheckedChange={(v) => set('sections', { ...c.sections, [k]: v })}
                    />
                    {sectionLabels[k]}
                  </label>
                </li>
              ))}
            </ul>
          </AdminSection>
        </TabsContent>

        <TabsContent value="faq" className="pt-6">
          <AdminSection
            title="Preguntas frecuentes"
            actions={
              <Button
                size="sm"
                variant="outline"
                onClick={() => set('faqs', [...c.faqs, { id: tmpId('f'), q: '', a: '' }])}
              >
                Agregar pregunta
              </Button>
            }
          >
            <div className="space-y-4">
              {c.faqs.map((f, i) => {
                const upd = (p: Partial<typeof f>) =>
                  set(
                    'faqs',
                    c.faqs.map((x, n) => (n === i ? { ...x, ...p } : x)),
                  )
                return (
                  <fieldset key={f.id} className="card space-y-3 p-4">
                    <legend className="sr-only">Pregunta {i + 1}</legend>
                    <Field label="Pregunta">
                      {(a) => <Input {...a} value={f.q} onChange={(e) => upd({ q: e.target.value })} />}
                    </Field>
                    <Field label="Respuesta">
                      {(a) => (
                        <Textarea {...a} rows={3} value={f.a} onChange={(e) => upd({ a: e.target.value })} />
                      )}
                    </Field>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        set(
                          'faqs',
                          c.faqs.filter((_, n) => n !== i),
                        )
                      }
                    >
                      <Trash2 className="h-4 w-4" aria-hidden /> Quitar pregunta
                    </Button>
                  </fieldset>
                )
              })}
            </div>
          </AdminSection>
        </TabsContent>

        <TabsContent value="legal" className="pt-6">
          <p className="hint mb-4">
            Texto plano: los saltos de línea se respetan tal cual. Estos textos deben pasar por revisión legal
            antes de publicar la tienda.
          </p>
          <div className="space-y-6">
            {c.legal.map((l, i) => {
              const upd = (p: Partial<typeof l>) =>
                set(
                  'legal',
                  c.legal.map((x, n) => (n === i ? { ...x, ...p } : x)),
                )
              return (
                <fieldset key={l.slug} className="card space-y-3 p-4">
                  <legend className="sr-only">{l.title}</legend>
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <Field label="Título" className="min-w-64 flex-1">
                      {(a) => (
                        <Input {...a} value={l.title} onChange={(e) => upd({ title: e.target.value })} />
                      )}
                    </Field>
                    <p className="text-sm text-bosque/70">
                      /legal/{l.slug} · actualizada {formatDate(l.updatedAt)}
                    </p>
                  </div>
                  <Field label="Texto">
                    {(a) => (
                      <Textarea
                        {...a}
                        rows={10}
                        value={l.body}
                        onChange={(e) => upd({ body: e.target.value })}
                      />
                    )}
                  </Field>
                </fieldset>
              )
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}

export function ContentPage() {
  const q = useQuery({ queryKey: ['admin', 'content'], queryFn: adminApi.content })
  if (!q.data) return <PageLoader />
  return <ContentEditor initial={q.data} />
}

/* ---------- Envíos ---------- */
function ZonesEditor({ initial }: { initial: ShippingZone[] }) {
  const [zones, setZones] = useState(() =>
    [...initial].sort((a, b) => a.department.localeCompare(b.department, 'es')),
  )
  const save = useSave(adminApi.saveZones, { success: 'Tarifas guardadas', invalidate: [['zones']] })
  const upd = (i: number, p: Partial<ShippingZone>) =>
    setZones((l) => l.map((z, n) => (n === i ? { ...z, ...p } : z)))
  return (
    <AdminSection
      title="Tarifas por destino"
      actions={
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              setZones((l) => [...l, { id: tmpId('z'), department: '', city: '', price: 0, days: '' }])
            }
          >
            Agregar destino
          </Button>
          <Button
            size="sm"
            onClick={() => save.mutate(zones.map((z) => ({ ...z, city: z.city?.trim() || undefined })))}
            loading={save.isPending}
          >
            Guardar tarifas
          </Button>
        </div>
      }
    >
      <p className="hint mb-3">
        Una tarifa con ciudad gana sobre la del departamento. Si el destino no está en la lista, el envío se
        acuerda por WhatsApp.
      </p>
      <MutationError error={save.error} />
      <div className="scroll-x card">
        <table className="table-base">
          <thead>
            <tr>
              <th>Departamento</th>
              <th>Ciudad (opcional)</th>
              <th>Tarifa</th>
              <th>Días estimados</th>
              <th>
                <span className="sr-only">Quitar</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {zones.map((z, i) => (
              <tr key={z.id}>
                <td>
                  <NativeSelect
                    aria-label="Departamento"
                    value={z.department}
                    onChange={(e) => upd(i, { department: e.target.value })}
                    className="h-10 min-w-44"
                  >
                    <option value="">Elige…</option>
                    {DEPARTMENTS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </NativeSelect>
                </td>
                <td>
                  <Input
                    aria-label="Ciudad"
                    value={z.city ?? ''}
                    onChange={(e) => upd(i, { city: e.target.value })}
                    placeholder="Todo el departamento"
                    className="h-10 min-w-44"
                  />
                </td>
                <td>
                  <Input
                    aria-label="Tarifa en pesos"
                    inputMode="numeric"
                    value={z.price ? String(z.price) : ''}
                    onChange={(e) => upd(i, { price: toInt(e.target.value) })}
                    placeholder="0 = gratis"
                    className="h-10 w-32"
                  />
                </td>
                <td>
                  <Input
                    aria-label="Días estimados"
                    value={z.days}
                    onChange={(e) => upd(i, { days: e.target.value })}
                    placeholder="2 a 4 días hábiles"
                    className="h-10 min-w-40"
                  />
                </td>
                <td>
                  <button
                    type="button"
                    onClick={() => setZones((l) => l.filter((_, n) => n !== i))}
                    aria-label={`Quitar ${z.city || z.department || 'destino'}`}
                    className="rounded-full p-2 hover:bg-alerta-soft"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminSection>
  )
}

export function ShippingPage() {
  const zones = useZones()
  const { settings } = useSettings()
  return (
    <div>
      <AdminHeader
        title="Envíos"
        intro={`Envío gratis desde ${formatCOP(settings.freeShippingFrom)}; ese valor se cambia en Configuración.`}
      />
      {zones.data ? <ZonesEditor initial={zones.data} /> : <Skeleton className="h-96" />}
    </div>
  )
}

/* ---------- Cupones ---------- */
function CouponsEditor({ initial }: { initial: Coupon[] }) {
  const [list, setList] = useState(initial)
  const save = useSave(adminApi.saveCoupons, {
    success: 'Cupones guardados',
    invalidate: [['admin', 'coupons']],
  })
  const upd = (i: number, p: Partial<Coupon>) =>
    setList((l) => l.map((c, n) => (n === i ? { ...c, ...p } : c)))
  const now = new Date().toISOString()
  return (
    <div>
      <AdminHeader
        title="Cupones"
        intro="El cliente escribe el código en el carrito. El descuento se calcula sobre los productos, sin el envío."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() =>
                setList((l) => [
                  ...l,
                  {
                    id: tmpId('c'),
                    code: '',
                    type: 'PERCENT',
                    value: 10,
                    minAmount: 0,
                    maxUses: 0,
                    uses: 0,
                    active: true,
                    startsAt: now,
                    endsAt: dayjs().add(30, 'day').endOf('day').toISOString(),
                  },
                ])
              }
            >
              Agregar cupón
            </Button>
            <Button onClick={() => save.mutate(list)} loading={save.isPending}>
              Guardar cupones
            </Button>
          </>
        }
      />
      <MutationError error={save.error} />
      <div className="space-y-4">
        {list.map((c, i) => {
          const state = !c.active
            ? 'Inactivo'
            : c.endsAt < now
              ? 'Vencido'
              : c.maxUses > 0 && c.uses >= c.maxUses
                ? 'Agotado'
                : c.startsAt > now
                  ? 'Programado'
                  : 'Vigente'
          return (
            <fieldset key={c.id} className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
              <legend className="sr-only">Cupón {c.code || i + 1}</legend>
              <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
                <label className="flex items-center gap-2">
                  <Switch checked={c.active} onCheckedChange={(v) => upd(i, { active: v })} />
                  Activo
                </label>
                <Badge tone={state === 'Vigente' ? 'cobalto' : 'neutral'}>{state}</Badge>
                <span className="num text-sm text-bosque/70">
                  Usado {c.uses} {c.maxUses > 0 ? `de ${c.maxUses}` : ''} {c.uses === 1 ? 'vez' : 'veces'}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-auto"
                  onClick={() => setList((l) => l.filter((_, n) => n !== i))}
                >
                  <Trash2 className="h-4 w-4" aria-hidden /> Quitar
                </Button>
              </div>
              <Field label="Código">
                {(a) => (
                  <Input
                    {...a}
                    value={c.code}
                    onChange={(e) =>
                      upd(i, { code: e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '') })
                    }
                  />
                )}
              </Field>
              <Field label="Tipo">
                {(a) => (
                  <NativeSelect
                    {...a}
                    value={c.type}
                    onChange={(e) => upd(i, { type: e.target.value as Coupon['type'] })}
                  >
                    <option value="PERCENT">Porcentaje</option>
                    <option value="FIXED">Valor fijo</option>
                  </NativeSelect>
                )}
              </Field>
              <Field label={c.type === 'PERCENT' ? 'Porcentaje' : 'Valor en pesos'}>
                {(a) => (
                  <Input
                    {...a}
                    inputMode="numeric"
                    value={c.value ? String(c.value) : ''}
                    onChange={(e) => upd(i, { value: toInt(e.target.value) })}
                  />
                )}
              </Field>
              <Field label="Compra mínima" hint="0 = sin mínimo">
                {(a) => (
                  <Input
                    {...a}
                    inputMode="numeric"
                    value={String(c.minAmount)}
                    onChange={(e) => upd(i, { minAmount: toInt(e.target.value) })}
                  />
                )}
              </Field>
              <Field label="Desde">
                {(a) => (
                  <Input
                    {...a}
                    type="date"
                    value={toInputDate(c.startsAt)}
                    onChange={(e) => e.target.value && upd(i, { startsAt: fromInputDate(e.target.value) })}
                  />
                )}
              </Field>
              <Field label="Hasta">
                {(a) => (
                  <Input
                    {...a}
                    type="date"
                    value={toInputDate(c.endsAt)}
                    onChange={(e) =>
                      e.target.value && upd(i, { endsAt: fromInputDate(e.target.value, true) })
                    }
                  />
                )}
              </Field>
              <Field label="Usos máximos" hint="0 = sin límite">
                {(a) => (
                  <Input
                    {...a}
                    inputMode="numeric"
                    value={String(c.maxUses)}
                    onChange={(e) => upd(i, { maxUses: toInt(e.target.value) })}
                  />
                )}
              </Field>
            </fieldset>
          )
        })}
        {list.length === 0 && (
          <p className="text-bosque/70">No hay cupones. Agrega uno para ofrecer descuentos con código.</p>
        )}
      </div>
    </div>
  )
}

export function CouponsPage() {
  const q = useQuery({ queryKey: ['admin', 'coupons'], queryFn: adminApi.coupons })
  if (!q.data) return <PageLoader />
  return <CouponsEditor initial={q.data} />
}

/* ---------- Configuración ---------- */
function SettingsEditor({ initial }: { initial: Settings }) {
  const [s, setS] = useState(initial)
  const save = useSave(adminApi.saveSettings, {
    success: 'Configuración guardada',
    invalidate: [['settings']],
  })
  const text = (k: keyof Settings, label: string, hint?: string) => (
    <Field label={label} hint={hint}>
      {(a) => (
        <Input
          {...a}
          value={String(s[k] ?? '')}
          onChange={(e) => setS((x) => ({ ...x, [k]: e.target.value }))}
        />
      )}
    </Field>
  )
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        save.mutate({
          ...s,
          whatsapp: s.whatsapp.replace(/\D/g, ''),
          instagram: s.instagram || undefined,
          facebook: s.facebook || undefined,
          tiktok: s.tiktok || undefined,
        })
      }}
    >
      <AdminHeader
        title="Configuración"
        intro="Datos de contacto y reglas de la tienda."
        actions={
          <Button type="submit" loading={save.isPending}>
            Guardar configuración
          </Button>
        }
      />
      <MutationError error={save.error} />
      <AdminSection title="Contacto">
        <div className="grid gap-4 sm:grid-cols-2">
          {text('whatsapp', 'WhatsApp de pedidos', 'Con indicativo 57, sin espacios: 573001234567')}
          {text('hours', 'Horario de atención')}
          {text('phone', 'Teléfono')}
          {text('email', 'Correo')}
          {text('city', 'Ciudad')}
        </div>
      </AdminSection>
      <AdminSection title="Redes sociales">
        <div className="grid gap-4 sm:grid-cols-3">
          {text('instagram', 'Instagram', 'Enlace completo')}
          {text('facebook', 'Facebook', 'Enlace completo')}
          {text('tiktok', 'TikTok', 'Enlace completo')}
        </div>
      </AdminSection>
      <AdminSection title="Reglas">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Envío gratis desde" hint="En pesos. 0 = nunca gratis">
            {(a) => (
              <Input
                {...a}
                inputMode="numeric"
                value={String(s.freeShippingFrom)}
                onChange={(e) => setS((x) => ({ ...x, freeShippingFrom: toInt(e.target.value) }))}
              />
            )}
          </Field>
          <Field
            label="Reserva de stock"
            hint="Horas que se apartan los productos de un pedido sin confirmar (1 a 168)"
          >
            {(a) => (
              <Input
                {...a}
                inputMode="numeric"
                value={String(s.reserveHours)}
                onChange={(e) => setS((x) => ({ ...x, reserveHours: toInt(e.target.value) }))}
              />
            )}
          </Field>
        </div>
      </AdminSection>
    </form>
  )
}

export function SettingsPage() {
  const { data } = useSettings()
  if (!data) return <PageLoader />
  return <SettingsEditor initial={data} />
}

/* ---------- Reportes ---------- */
type ReportKind = 'ventas' | 'productos' | 'inventario' | 'clientes'
const REPORTS: Record<ReportKind, string> = {
  ventas: 'Ventas por pedido',
  productos: 'Productos vendidos',
  inventario: 'Inventario actual',
  clientes: 'Clientes',
}

export function ReportsPage() {
  const [kind, setKind] = useState<ReportKind>('ventas')
  const [from, setFrom] = useState(dayjs().startOf('month').format('YYYY-MM-DD'))
  const [to, setTo] = useState(dayjs().format('YYYY-MM-DD'))
  const ranged = kind === 'ventas' || kind === 'productos'
  const range = { desde: fromInputDate(from), hasta: fromInputDate(to, true) }
  const orders = useQuery({
    queryKey: ['admin', 'orders', 'report', range],
    queryFn: () => adminApi.orders(range),
    enabled: ranged,
  })
  const inv = useQuery({
    queryKey: ['admin', 'inventory'],
    queryFn: adminApi.inventory,
    enabled: kind === 'inventario',
  })
  const customers = useQuery({
    queryKey: ['admin', 'customers'],
    queryFn: adminApi.customers,
    enabled: kind === 'clientes',
  })

  let rows: Record<string, string | number>[] = []
  const sales = (orders.data ?? []).filter(countsAsSale)
  if (kind === 'ventas')
    rows = sales.map((o) => ({
      Pedido: o.code,
      Fecha: formatDateTime(o.createdAt),
      Estado: ORDER_STATUS_LABEL[o.status],
      Origen: o.source === 'WEB' ? 'Tienda' : 'Manual',
      Cliente: o.address.fullName,
      Ciudad: o.address.city,
      Subtotal: o.subtotal,
      Descuento: o.discount,
      Envío: o.shipping,
      Total: o.total,
      Pago: o.paymentMethod ?? '',
    }))
  if (kind === 'productos') {
    const byVariant = new Map<
      string,
      { Producto: string; Presentación: string; Unidades: number; Ventas: number }
    >()
    for (const o of sales)
      for (const l of o.lines) {
        const r = byVariant.get(l.variantId) ?? {
          Producto: l.name,
          Presentación: l.variantLabel,
          Unidades: 0,
          Ventas: 0,
        }
        r.Unidades += l.quantity
        r.Ventas += l.unitPrice * l.quantity
        byVariant.set(l.variantId, r)
      }
    rows = [...byVariant.values()].sort((a, b) => b.Ventas - a.Ventas)
  }
  if (kind === 'inventario')
    rows = (inv.data ?? []).map((r) => ({
      Producto: r.productName,
      Presentación: variantLabel(r.variant),
      SKU: r.variant.sku,
      Stock: r.variant.stock,
      Precio: r.variant.price,
      'Valor a precio de venta': r.variant.stock * r.variant.price,
    }))
  if (kind === 'clientes')
    rows = (customers.data ?? []).map((c) => ({
      Cliente: c.name,
      Correo: c.email,
      Celular: c.phone ?? '',
      Tipo: c.guest ? 'Sin cuenta' : 'Con cuenta',
      Pedidos: c.ordersCount,
      Compras: c.totalSpent,
    }))

  const loading = ranged ? orders.isPending : kind === 'inventario' ? inv.isPending : customers.isPending
  const cols = rows[0] ? Object.keys(rows[0]) : []
  const money = new Set([
    'Subtotal',
    'Descuento',
    'Envío',
    'Total',
    'Ventas',
    'Precio',
    'Valor a precio de venta',
    'Compras',
  ])
  const totalSales = kind === 'ventas' ? sales.reduce((s, o) => s + o.total, 0) : 0

  return (
    <div>
      <AdminHeader
        title="Reportes"
        intro="Consulta la vista previa y descarga el CSV para abrirlo en Excel."
      />
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <Field label="Reporte">
          {(a) => (
            <NativeSelect {...a} value={kind} onChange={(e) => setKind(e.target.value as ReportKind)}>
              {(Object.keys(REPORTS) as ReportKind[]).map((k) => (
                <option key={k} value={k}>
                  {REPORTS[k]}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
        {ranged && (
          <>
            <Field label="Desde">
              {(a) => (
                <Input
                  {...a}
                  type="date"
                  value={from}
                  max={to}
                  onChange={(e) => e.target.value && setFrom(e.target.value)}
                />
              )}
            </Field>
            <Field label="Hasta">
              {(a) => (
                <Input
                  {...a}
                  type="date"
                  value={to}
                  min={from}
                  onChange={(e) => e.target.value && setTo(e.target.value)}
                />
              )}
            </Field>
          </>
        )}
        <Button
          disabled={!rows.length}
          onClick={() => downloadCsv(`healthy-dose-${kind}${ranged ? `-${from}-a-${to}` : ''}.csv`, rows)}
        >
          <Download className="h-4 w-4" aria-hidden /> Descargar CSV
        </Button>
      </div>
      {ranged && (
        <p className="mb-3 text-sm text-bosque/70">
          Solo pedidos confirmados en adelante, sin cancelados, vencidos ni por confirmar.
        </p>
      )}
      {kind === 'ventas' && rows.length > 0 && (
        <p className="mb-4">
          <span className="num font-bold">{rows.length}</span> pedidos por{' '}
          <span className="num font-bold">{formatCOP(totalSales)}</span>
        </p>
      )}
      {loading ? (
        <Skeleton className="h-96" />
      ) : rows.length === 0 ? (
        <p className="text-bosque/70">No hay datos para este reporte{ranged ? ' en esas fechas' : ''}.</p>
      ) : (
        <div className="scroll-x card max-h-[32rem]">
          <table className="table-base">
            <thead>
              <tr>
                {cols.map((c) => (
                  <th
                    key={c}
                    className={money.has(c) || typeof rows[0][c] === 'number' ? 'text-right' : undefined}
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 200).map((r, i) => (
                <tr key={i}>
                  {cols.map((c) => (
                    <td key={c} className={typeof r[c] === 'number' ? 'num text-right' : undefined}>
                      {money.has(c) ? formatCOP(Number(r[c])) : r[c]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > 200 && (
        <p className="hint mt-2">
          La vista previa muestra 200 de {rows.length} filas; el CSV las trae todas.
        </p>
      )}
    </div>
  )
}

/* ---------- Usuarios del panel ---------- */
function NewUserDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'ADMIN' | 'VENDEDOR'>('VENDEDOR')
  const [password, setPassword] = useState('')
  const create = useSave(adminApi.createUser, {
    success: 'Usuario creado',
    invalidate: [['admin', 'users']],
    onSuccess: onClose,
  })
  const valid = name.trim().length > 1 && /^\S+@\S+\.\S+$/.test(email) && password.length >= 8
  return (
    <Modal
      open
      onOpenChange={(o) => !o && onClose()}
      title="Nuevo usuario del panel"
      description="Comparte la contraseña inicial por un canal privado y pide que la cambie al entrar."
      footer={
        <Button
          disabled={!valid}
          loading={create.isPending}
          onClick={() => create.mutate({ name: name.trim(), email: email.trim(), role, password })}
        >
          Crear usuario
        </Button>
      }
    >
      <MutationError error={create.error} />
      <div className="grid gap-4">
        <Field label="Nombre">
          {(a) => <Input {...a} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />}
        </Field>
        <Field label="Correo">
          {(a) => (
            <Input
              {...a}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
            />
          )}
        </Field>
        <Field
          label="Rol"
          hint={
            role === 'VENDEDOR'
              ? 'Gestiona pedidos, inventario y consulta clientes.'
              : 'Acceso completo, incluida la configuración.'
          }
        >
          {(a) => (
            <NativeSelect
              {...a}
              value={role}
              onChange={(e) => setRole(e.target.value as 'ADMIN' | 'VENDEDOR')}
            >
              <option value="VENDEDOR">Vendedor</option>
              <option value="ADMIN">Administrador</option>
            </NativeSelect>
          )}
        </Field>
        <Field label="Contraseña inicial" hint="Mínimo 8 caracteres">
          {(a) => (
            <Input
              {...a}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
          )}
        </Field>
      </div>
    </Modal>
  )
}

export function UsersPage() {
  const me = useAuth((s) => s.user)
  const users = useQuery({ queryKey: ['admin', 'users'], queryFn: adminApi.users })
  const [creating, setCreating] = useState(false)
  const update = useSave(
    (v: { id: string; role?: 'ADMIN' | 'VENDEDOR'; active?: boolean }) =>
      adminApi.updateUser(v.id, { role: v.role, active: v.active }),
    {
      success: 'Usuario actualizado',
      invalidate: [['admin', 'users']],
    },
  )
  return (
    <div>
      <AdminHeader
        title="Usuarios del panel"
        intro="Quién entra al panel y con qué rol. Los clientes se gestionan en Clientes."
        actions={<Button onClick={() => setCreating(true)}>Crear usuario</Button>}
      />
      <MutationError error={update.error} />
      {users.isPending ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="scroll-x card">
          <table className="table-base">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Desde</th>
                <th>Acceso</th>
              </tr>
            </thead>
            <tbody>
              {users.data?.map((u) => {
                const self = u.id === me?.id
                return (
                  <tr key={u.id}>
                    <td className="font-bold">
                      {u.name} {self && <Badge tone="neutral">Tú</Badge>}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <NativeSelect
                        aria-label={`Rol de ${u.name}`}
                        value={u.role}
                        disabled={self}
                        onChange={(e) =>
                          update.mutate({ id: u.id, role: e.target.value as 'ADMIN' | 'VENDEDOR' })
                        }
                        className="h-10 w-44"
                      >
                        <option value="VENDEDOR">Vendedor</option>
                        <option value="ADMIN">Administrador</option>
                      </NativeSelect>
                    </td>
                    <td>{u.createdAt ? formatDate(u.createdAt) : '—'}</td>
                    <td>
                      <label className="flex items-center gap-2 text-sm">
                        <Switch
                          checked={u.active}
                          disabled={self}
                          onCheckedChange={(v) => update.mutate({ id: u.id, active: v })}
                          aria-label={`Acceso de ${u.name}`}
                        />
                        {u.active ? 'Activo' : 'Sin acceso'}
                      </label>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {creating && <NewUserDialog onClose={() => setCreating(false)} />}
    </div>
  )
}
