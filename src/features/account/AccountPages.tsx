import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Heart, MapPin, Package, Star } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { accountApi } from '@/api/account'
import { catalogApi } from '@/api/catalog'
import { errorMessage } from '@/api/client'
import { Seo } from '@/components/Seo'
import { Button } from '@/components/ui/button'
import { Alert, EmptyState, PageLoader, Skeleton, toast } from '@/components/ui/feedback'
import { Field, Input, NativeSelect, Textarea } from '@/components/ui/form'
import { ConfirmDialog, Modal } from '@/components/ui/overlay'
import { toCartLine } from '@/features/cart/useAddToCart'
import { ProductGrid } from '@/features/catalog/ProductCard'
import { OrderDetail, OrderTimeline, StatusBadge } from '@/features/orders/OrderView'
import { useAuth } from '@/store/auth'
import { useCart } from '@/store/cart'
import { useUi } from '@/store/ui'
import { useWishlist } from '@/store/wishlist'
import type { PublicOrder, SavedAddress } from '@/types'
import { cn } from '@/utils/cn'
import { DEPARTMENTS } from '@/utils/colombia'
import { formatDate } from '@/utils/dates'
import { formatCOP, formatPhone } from '@/utils/format'
import { addressSchema, passwordRule, phoneCO } from '@/utils/validation'

const Title = ({ children }: { children: string }) => (
  <>
    <Seo title={children} noindex />
    <h1 className="mb-6 border-b-4 border-bosque pb-3 text-4xl leading-none md:text-5xl">{children}</h1>
  </>
)

/** Agrega al carrito las líneas de un pedido anterior con precios y stock actuales. */
function useRepeatOrder() {
  const add = useCart((s) => s.add)
  const setCartOpen = useUi((s) => s.setCartOpen)
  return useMutation({
    mutationFn: accountApi.repeat,
    onSuccess: (products, order) => {
      let added = 0
      const missing: string[] = []
      for (const l of order.lines) {
        const p = products.find((x) => x.id === l.productId)
        const v = p?.variants.find((x) => x.id === l.variantId)
        if (!p || !v || v.stock === 0) {
          missing.push(l.name)
          continue
        }
        add(toCartLine(p, v), Math.min(l.quantity, v.stock))
        added++
      }
      if (added) {
        toast.success(
          'Agregamos el pedido al carrito',
          missing.length ? `Sin stock: ${missing.join(', ')}.` : 'Con los precios de hoy.',
        )
        setCartOpen(true)
      } else toast.error('Ningún producto de ese pedido tiene stock ahora')
    },
    onError: (e) => toast.error('No pudimos repetir el pedido', errorMessage(e)),
  })
}

export function OrdersPage() {
  const orders = useQuery({ queryKey: ['me', 'orders'], queryFn: accountApi.orders })
  const repeat = useRepeatOrder()
  return (
    <div>
      <Title>Mis pedidos</Title>
      {orders.isPending ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : orders.isError ? (
        <Alert tone="error">{errorMessage(orders.error)}</Alert>
      ) : orders.data.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="Aún no tienes pedidos con esta cuenta"
          action={
            <Button asChild>
              <Link to="/tienda">Ir a la tienda</Link>
            </Button>
          }
        >
          Los pedidos que hagas con la sesión iniciada aparecen aquí con su estado y número de guía.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {orders.data.map((o) => (
            <li key={o.code} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4">
              <div className="min-w-40 flex-1">
                <Link
                  to={`/mi-cuenta/pedidos/${o.code}`}
                  className="condensed text-2xl font-extrabold hover:underline"
                >
                  {o.code}
                </Link>
                <p className="text-sm text-bosque/70">
                  {formatDate(o.createdAt)} · {o.lines.reduce((n, l) => n + l.quantity, 0)} productos
                </p>
              </div>
              <StatusBadge status={o.status} />
              {o.trackingNumber && <p className="text-sm">Guía {o.trackingNumber}</p>}
              <p className="num w-28 text-right font-bold">{formatCOP(o.total)}</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => repeat.mutate(o)}
                loading={repeat.isPending && repeat.variables === o}
              >
                Repetir pedido
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ReviewDialog({
  order,
  productId,
  name,
  onClose,
}: {
  order: PublicOrder
  productId: string
  name: string
  onClose: () => void
}) {
  const qc = useQueryClient()
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const send = useMutation({
    mutationFn: () => accountApi.review({ orderCode: order.code, productId, rating, text }),
    onSuccess: () => {
      toast.success('Reseña publicada', 'Gracias por contarnos cómo te fue.')
      qc.invalidateQueries({ queryKey: ['me', 'reviews'] })
      qc.invalidateQueries({ queryKey: ['reviews'] })
      onClose()
    },
  })
  return (
    <Modal
      open
      onOpenChange={(o) => !o && onClose()}
      title={`Reseñar ${name}`}
      description="Tu nombre y ciudad aparecen junto a la reseña."
      footer={
        <Button onClick={() => send.mutate()} loading={send.isPending} disabled={text.trim().length < 10}>
          Publicar reseña
        </Button>
      }
    >
      {send.isError && (
        <Alert tone="error" className="mb-4">
          {errorMessage(send.error)}
        </Alert>
      )}
      <fieldset>
        <legend className="label">Calificación</legend>
        <div className="flex gap-1" role="radiogroup">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} de 5`}
              onClick={() => setRating(n)}
              className="rounded-full p-1"
            >
              <Star
                className={cn('h-8 w-8', n <= rating ? 'fill-capsula text-bosque' : 'text-bosque/30')}
                aria-hidden
              />
            </button>
          ))}
        </div>
      </fieldset>
      <Field label="Tu reseña" hint="Mínimo 10 caracteres." className="mt-4">
        {(a) => (
          <Textarea {...a} value={text} onChange={(e) => setText(e.target.value)} rows={4} maxLength={500} />
        )}
      </Field>
    </Modal>
  )
}

export function OrderDetailPage() {
  const { codigo = '' } = useParams()
  const order = useQuery({ queryKey: ['me', 'orders', codigo], queryFn: () => accountApi.order(codigo) })
  const reviewed = useQuery({ queryKey: ['me', 'reviews'], queryFn: accountApi.reviewed })
  const repeat = useRepeatOrder()
  const [reviewing, setReviewing] = useState<{ productId: string; name: string } | null>(null)
  if (order.isPending) return <PageLoader />
  if (order.isError) return <Alert tone="error">{errorMessage(order.error)}</Alert>
  const o = order.data
  const toReview =
    o.status === 'ENTREGADO'
      ? o.lines.filter((l, i, all) => all.findIndex((x) => x.productId === l.productId) === i)
      : []

  return (
    <div>
      <Seo title={`Pedido ${o.code}`} noindex />
      <Link to="/mi-cuenta" className="link text-sm">
        Mis pedidos
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-3 border-b-4 border-bosque pb-3">
        <h1 className="text-4xl leading-none md:text-5xl">Pedido {o.code}</h1>
        <StatusBadge status={o.status} />
        <Button
          size="sm"
          variant="outline"
          className="ml-auto"
          onClick={() => repeat.mutate(o)}
          loading={repeat.isPending}
        >
          Repetir pedido
        </Button>
      </div>
      <div className="mt-6 grid gap-10 xl:grid-cols-[16rem_1fr]">
        <OrderTimeline order={o} />
        <OrderDetail order={o} />
      </div>
      {toReview.length > 0 && (
        <section className="mt-10" aria-labelledby="resenar">
          <h2 id="resenar" className="text-2xl">
            ¿Cómo te fue?
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {toReview.map((l) => {
              const done = reviewed.data?.some((r) => r.orderCode === o.code && r.productId === l.productId)
              return (
                <li key={l.productId}>
                  <Button
                    size="sm"
                    variant={done ? 'ghost' : 'outline'}
                    disabled={done}
                    onClick={() => setReviewing({ productId: l.productId, name: l.name })}
                  >
                    {done ? `Reseñaste ${l.name}` : `Reseñar ${l.name}`}
                  </Button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      {reviewing && <ReviewDialog order={o} {...reviewing} onClose={() => setReviewing(null)} />}
    </div>
  )
}

const addressForm = addressSchema.extend({
  label: z.string().trim().min(2, 'Ponle un nombre, por ejemplo Casa.').max(30),
})
type AddrIn = z.input<typeof addressForm>
type AddrOut = z.output<typeof addressForm>

function AddressDialog({ initial, onClose }: { initial?: SavedAddress; onClose: () => void }) {
  const qc = useQueryClient()
  const user = useAuth((s) => s.user)
  const f = useForm<AddrIn, unknown, AddrOut>({
    resolver: zodResolver(addressForm),
    defaultValues: initial
      ? {
          ...initial,
          email: initial.email ?? '',
          document: initial.document ?? '',
          neighborhood: initial.neighborhood ?? '',
          notes: initial.notes ?? '',
        }
      : {
          label: 'Casa',
          fullName: user?.name ?? '',
          phone: user?.phone ?? '',
          department: '',
          city: '',
          address: '',
        },
  })
  const e = f.formState.errors
  const save = useMutation({
    mutationFn: (v: AddrOut) => accountApi.saveAddress({ ...v, id: initial?.id }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['me', 'addresses'] })
      toast.success(initial ? 'Dirección actualizada' : 'Dirección guardada')
      onClose()
    },
  })
  return (
    <Modal
      open
      onOpenChange={(o) => !o && onClose()}
      title={initial ? 'Editar dirección' : 'Nueva dirección'}
      footer={
        <Button type="submit" form="address-form" loading={save.isPending}>
          Guardar dirección
        </Button>
      }
    >
      <form
        id="address-form"
        onSubmit={f.handleSubmit((v) => save.mutate(v))}
        noValidate
        className="grid gap-4 sm:grid-cols-2"
      >
        {save.isError && (
          <Alert tone="error" className="sm:col-span-2">
            {errorMessage(save.error)}
          </Alert>
        )}
        <Field label="Nombre de la dirección" error={e.label?.message}>
          {(a) => <Input {...a} {...f.register('label')} />}
        </Field>
        <Field label="Quién recibe" error={e.fullName?.message}>
          {(a) => <Input {...a} {...f.register('fullName')} autoComplete="name" />}
        </Field>
        <Field label="Celular" error={e.phone?.message}>
          {(a) => <Input {...a} {...f.register('phone')} inputMode="tel" autoComplete="tel" />}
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
        <Field label="Ciudad o municipio" error={e.city?.message}>
          {(a) => <Input {...a} {...f.register('city')} />}
        </Field>
        <Field label="Barrio" hint="Opcional" error={e.neighborhood?.message}>
          {(a) => <Input {...a} {...f.register('neighborhood')} />}
        </Field>
        <Field label="Dirección" error={e.address?.message} className="sm:col-span-2">
          {(a) => <Input {...a} {...f.register('address')} autoComplete="street-address" />}
        </Field>
        <Field
          label="Notas para la entrega"
          hint="Opcional"
          error={e.notes?.message}
          className="sm:col-span-2"
        >
          {(a) => <Textarea {...a} {...f.register('notes')} rows={2} />}
        </Field>
      </form>
    </Modal>
  )
}

export function AddressesPage() {
  const qc = useQueryClient()
  const list = useQuery({ queryKey: ['me', 'addresses'], queryFn: accountApi.addresses })
  const [editing, setEditing] = useState<SavedAddress | 'new' | null>(null)
  const [deleting, setDeleting] = useState<SavedAddress | null>(null)
  const del = useMutation({
    mutationFn: (id: string) => accountApi.deleteAddress(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['me', 'addresses'] })
      toast.info('Dirección eliminada')
    },
  })
  return (
    <div>
      <Title>Direcciones</Title>
      <Button onClick={() => setEditing('new')}>Agregar dirección</Button>
      <div className="mt-6">
        {list.isPending ? (
          <Skeleton className="h-32" />
        ) : !list.data?.length ? (
          <EmptyState icon={<MapPin className="h-6 w-6" />} title="No tienes direcciones guardadas">
            Guarda tu dirección y la precargamos cada vez que hagas un pedido.
          </EmptyState>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {list.data.map((a) => (
              <li key={a.id} className="card p-5">
                <p className="condensed text-2xl font-extrabold">{a.label}</p>
                <p className="mt-1">
                  {a.fullName} · {formatPhone(a.phone)}
                </p>
                <p>
                  {[a.address, a.neighborhood].filter(Boolean).join(', ')}, {a.city}, {a.department}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditing(a)}>
                    Editar
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setDeleting(a)}>
                    Eliminar
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {editing && (
        <AddressDialog initial={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />
      )}
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="¿Eliminar esta dirección?"
        description={deleting ? `${deleting.label}: ${deleting.address}, ${deleting.city}.` : ''}
        confirmLabel="Eliminar dirección"
        onConfirm={() => deleting && del.mutate(deleting.id)}
      />
    </div>
  )
}

export function FavoritesPage() {
  const ids = useWishlist((s) => s.ids)
  const user = useAuth((s) => s.user)
  const products = useQuery({
    queryKey: ['favorites', ids],
    queryFn: () => catalogApi.lookup(ids),
    enabled: ids.length > 0,
  })
  return (
    <div className={cn(!user && 'container py-10')}>
      <Title>Favoritos</Title>
      {ids.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-6 w-6" />}
          title="Aún no guardas favoritos"
          action={
            <Button asChild>
              <Link to="/tienda">Explorar la tienda</Link>
            </Button>
          }
        >
          Toca el corazón de un producto para encontrarlo aquí después. Se guardan en este navegador.
        </EmptyState>
      ) : products.isPending ? (
        <Skeleton className="h-72" />
      ) : (
        <ProductGrid products={products.data ?? []} />
      )}
    </div>
  )
}

const profileSchema = z.object({
  name: z.string().trim().min(3, 'Escribe tu nombre y apellido.').max(80),
  phone: phoneCO.optional().or(z.literal('')),
})
const passwordSchema = z
  .object({
    current: z.string().min(1, 'Escribe tu contraseña actual.'),
    next: passwordRule,
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { message: 'Las contraseñas no coinciden.', path: ['confirm'] })

export function ProfilePage() {
  const user = useAuth((s) => s.user)!
  const navigate = useNavigate()
  const pf = useForm<z.input<typeof profileSchema>, unknown, z.output<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, phone: user.phone ?? '' },
  })
  const pw = useForm<z.input<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) })
  const saveProfile = useMutation({
    mutationFn: (v: z.output<typeof profileSchema>) =>
      accountApi.updateProfile({ name: v.name, phone: v.phone || undefined }),
    onSuccess: (u) => {
      const s = useAuth.getState()
      s.setSession({ accessToken: s.accessToken!, user: u })
      toast.success('Datos actualizados')
    },
  })
  const savePw = useMutation({
    mutationFn: (v: z.input<typeof passwordSchema>) =>
      accountApi.changePassword({ current: v.current, next: v.next }),
    onSuccess: () => {
      pw.reset({ current: '', next: '', confirm: '' })
      toast.success('Contraseña cambiada')
    },
  })
  return (
    <div>
      <Title>Datos personales</Title>
      <div className="grid gap-12 xl:grid-cols-2">
        <form
          onSubmit={pf.handleSubmit((v) => saveProfile.mutate(v))}
          noValidate
          className="max-w-md space-y-4"
        >
          {saveProfile.isError && <Alert tone="error">{errorMessage(saveProfile.error)}</Alert>}
          <Field label="Correo" hint="Para cambiarlo escríbenos por WhatsApp.">
            {(a) => <Input {...a} value={user.email} disabled readOnly />}
          </Field>
          <Field label="Nombre y apellido" error={pf.formState.errors.name?.message}>
            {(a) => <Input {...a} {...pf.register('name')} autoComplete="name" />}
          </Field>
          <Field label="Celular" error={pf.formState.errors.phone?.message}>
            {(a) => <Input {...a} {...pf.register('phone')} inputMode="tel" autoComplete="tel" />}
          </Field>
          <Button type="submit" loading={saveProfile.isPending}>
            Guardar datos
          </Button>
        </form>
        <form onSubmit={pw.handleSubmit((v) => savePw.mutate(v))} noValidate className="max-w-md space-y-4">
          <h2 className="text-2xl">Cambiar contraseña</h2>
          {savePw.isError && <Alert tone="error">{errorMessage(savePw.error)}</Alert>}
          <Field label="Contraseña actual" error={pw.formState.errors.current?.message}>
            {(a) => (
              <Input {...a} {...pw.register('current')} type="password" autoComplete="current-password" />
            )}
          </Field>
          <Field
            label="Contraseña nueva"
            hint="Mínimo 8 caracteres, con letras y números."
            error={pw.formState.errors.next?.message}
          >
            {(a) => <Input {...a} {...pw.register('next')} type="password" autoComplete="new-password" />}
          </Field>
          <Field label="Repite la contraseña nueva" error={pw.formState.errors.confirm?.message}>
            {(a) => <Input {...a} {...pw.register('confirm')} type="password" autoComplete="new-password" />}
          </Field>
          <Button type="submit" variant="outline" loading={savePw.isPending}>
            Cambiar contraseña
          </Button>
        </form>
      </div>
      <p className="mt-12 text-sm">
        ¿Buscas un pedido hecho sin cuenta?{' '}
        <button type="button" className="link" onClick={() => navigate('/seguir-pedido')}>
          Seguir pedido
        </button>
      </p>
    </div>
  )
}
