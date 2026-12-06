import { http, HttpResponse, type PathParams } from 'msw'
import type {
  Category,
  Coupon,
  Customer,
  Dashboard,
  Goal,
  InventoryRow,
  Order,
  OrderStatus,
  Product,
  Settings,
  ShippingAddress,
  ShippingZone,
  SiteContent,
} from '@/types'
import { variantLabel } from '@/utils/catalog'
import { canMoveTo, countsAsSale, orderCode } from '@/utils/orders'
import { addressSchema } from '@/utils/validation'
import { db, expireOrders, findVariant, logMovement, moveStock, nextId, save, setStatus } from '../db'
import type { MockUser } from '../data'
import { fail, url, userFrom } from '../http'

type Args = { request: Request; params: PathParams }

/** ADMIN y VENDEDOR operan pedidos; precios, catálogo y configuración son solo de ADMIN (plan §4.7). */
const staff =
  (fn: (a: Args, u: MockUser) => Response | Promise<Response>, adminOnly = false) =>
  (a: Args) => {
    const u = userFrom(a.request)
    if (!u) return fail(401, 'Tu sesión terminó. Ingresa de nuevo.')
    if (u.role === 'CLIENTE' || (adminOnly && u.role !== 'ADMIN'))
      return fail(403, 'Tu rol no tiene permiso para esta acción.')
    return fn(a, u)
  }
const admin = (fn: (a: Args, u: MockUser) => Response | Promise<Response>) => staff(fn, true)

const DAY = 86_400_000
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
const sold = countsAsSale

function dashboard(): Dashboard {
  expireOrders()
  const today = startOfDay(new Date())
  const todayByStatus: Dashboard['todayByStatus'] = {}
  for (const o of db.orders.filter((o) => new Date(o.createdAt) >= today))
    todayByStatus[o.status] = (todayByStatus[o.status] ?? 0) + 1
  const since = (days: number) =>
    db.orders.filter((o) => sold(o) && new Date(o.createdAt) >= new Date(today.getTime() - (days - 1) * DAY))
  const salesByDay = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(today.getTime() - (29 - i) * DAY)
    const next = new Date(d.getTime() + DAY)
    const total = db.orders
      .filter((o) => sold(o) && new Date(o.createdAt) >= d && new Date(o.createdAt) < next)
      .reduce((s, o) => s + o.total, 0)
    return { day: d.toISOString(), total }
  })
  const qty = new Map<string, number>()
  for (const o of since(30)) for (const l of o.lines) qty.set(l.name, (qty.get(l.name) ?? 0) + l.quantity)
  const soon = Date.now() + 60 * DAY
  return {
    todayByStatus,
    weekSales: since(7).reduce((s, o) => s + o.total, 0),
    monthSales: since(30).reduce((s, o) => s + o.total, 0),
    salesByDay,
    topProducts: [...qty]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, quantity]) => ({ name, quantity })),
    lowStock: db.products
      .filter((p) => p.active)
      .flatMap((p) =>
        p.variants
          .filter((v) => v.stock <= 5)
          .map((v) => ({ productName: p.name, variantLabel: variantLabel(v), stock: v.stock })),
      )
      .sort((a, b) => a.stock - b.stock),
    expiringLots: db.products
      .flatMap((p) =>
        p.variants.flatMap((v) =>
          v.lots
            .filter((l) => l.quantity > 0 && new Date(l.expiresAt).getTime() < soon)
            .map((l) => ({
              productName: p.name,
              variantLabel: variantLabel(v),
              code: l.code,
              expiresAt: l.expiresAt,
            })),
        ),
      )
      .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt)),
  }
}

function validateProduct(p: Product): string | null {
  if (!p.name?.trim()) return 'El producto necesita nombre.'
  if (!/^[a-z0-9-]+$/.test(p.slug)) return 'La URL solo admite minúsculas, números y guiones.'
  if (db.products.some((x) => x.slug === p.slug && x.id !== p.id)) return 'Ya existe un producto con esa URL.'
  if (!db.categories.some((c) => c.slug === p.categorySlug)) return 'Elige una categoría.'
  if (!p.variants.length) return 'Agrega al menos una presentación.'
  for (const v of p.variants) {
    if (!v.size.trim()) return 'Cada presentación necesita tamaño o contenido.'
    if (!(v.price > 0)) return 'Cada presentación necesita un precio mayor a cero.'
    if (v.previousPrice !== undefined && v.previousPrice <= v.price)
      return 'El precio anterior debe ser mayor que el actual; si no hubo rebaja real, déjalo vacío.'
  }
  const skus = p.variants.map((v) => v.sku.trim())
  if (skus.some((s) => !s) || new Set(skus).size !== skus.length)
    return 'Cada presentación necesita un código (SKU) distinto.'
  const cat = db.categories.find((c) => c.slug === p.categorySlug)
  if (p.active && cat?.requiresInvima && !p.invima?.trim())
    return `Los productos de ${cat.name} necesitan registro sanitario INVIMA para activarse.`
  return null
}

function customers(): Customer[] {
  const stats = (match: (o: Order) => boolean) => {
    const list = db.orders.filter((o) => match(o) && sold(o))
    return { ordersCount: list.length, totalSpent: list.reduce((s, o) => s + o.total, 0) }
  }
  const registered: Customer[] = db.users
    .filter((u) => u.role === 'CLIENTE')
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: u.role,
      guest: false,
      active: u.active,
      createdAt: u.createdAt,
      ...stats((o) => o.userId === u.id),
    }))
  const guests = new Map<string, Customer>()
  for (const o of db.orders.filter((o) => !o.userId)) {
    const phone = o.address.phone
    if (!guests.has(phone))
      guests.set(phone, {
        id: `g-${phone}`,
        name: o.address.fullName,
        email: o.address.email ?? '',
        phone,
        role: 'CLIENTE',
        guest: true,
        active: true,
        createdAt: o.createdAt,
        ...stats((x) => !x.userId && x.address.phone === phone),
      })
  }
  return [...registered, ...guests.values()].sort((a, b) => b.totalSpent - a.totalSpent)
}

const replaceAll = <T>(key: 'zones' | 'coupons', validate?: (list: T[]) => string | null) =>
  admin(async ({ request }) => {
    const list = (await request.json()) as T[]
    const err = validate?.(list)
    if (err) return fail(422, err)
    ;(db[key] as unknown as T[]) = list
    save()
    return HttpResponse.json(list)
  })

export const adminHandlers = [
  http.get(
    url('/admin/dashboard'),
    staff(() => HttpResponse.json(dashboard())),
  ),

  /* ---------- Pedidos ---------- */
  http.get(
    url('/admin/orders'),
    staff(({ request }) => {
      expireOrders()
      const sp = new URL(request.url).searchParams
      const status = sp.get('estado')
      const q = (sp.get('q') ?? '').toLowerCase().trim()
      const from = sp.get('desde')
      const to = sp.get('hasta')
      const list = db.orders
        .filter((o) => !status || o.status === status)
        .filter((o) => !from || o.createdAt >= from)
        .filter((o) => !to || o.createdAt <= to)
        .filter(
          (o) =>
            !q ||
            [o.code, o.address.fullName, o.address.phone, o.address.city].join(' ').toLowerCase().includes(q),
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      return HttpResponse.json(list)
    }),
  ),
  http.get(
    url('/admin/orders/:code'),
    staff(({ params }) => {
      const o = db.orders.find((x) => x.code === params.code)
      return o ? HttpResponse.json(o) : fail(404, 'No existe ese pedido.')
    }),
  ),
  http.patch(
    url('/admin/orders/:code'),
    staff(async ({ request, params }, u) => {
      const o = db.orders.find((x) => x.code === params.code)
      if (!o) return fail(404, 'No existe ese pedido.')
      const b = (await request.json()) as Partial<
        Pick<Order, 'status' | 'paymentMethod' | 'carrier' | 'trackingNumber' | 'internalNote'>
      > & { note?: string }
      // Se valida sobre el resultado antes de tocar el pedido: un cambio rechazado no deja datos a medias.
      const pick = (v: string | undefined, prev: string | undefined) =>
        v === undefined ? prev : v || undefined
      const next = {
        paymentMethod: pick(b.paymentMethod, o.paymentMethod),
        carrier: pick(b.carrier, o.carrier),
        trackingNumber: pick(b.trackingNumber, o.trackingNumber),
        internalNote: pick(b.internalNote, o.internalNote),
      }
      const moving = b.status && b.status !== o.status ? b.status : null
      if (moving) {
        if (!canMoveTo(o.status, moving))
          return fail(422, 'Ese cambio de estado no está permitido desde el estado actual.')
        if (moving === 'DESPACHADO' && (!next.carrier || !next.trackingNumber))
          return fail(422, 'Para despachar, registra la transportadora y el número de guía.')
        if (moving === 'PAGADO' && !next.paymentMethod)
          return fail(422, 'Registra la forma de pago acordada antes de marcarlo pagado.')
      }
      Object.assign(o, next)
      if (moving) setStatus(o, moving, u.name, b.note)
      save()
      return HttpResponse.json(o)
    }),
  ),
  /** Pedido manual: ventas que llegan por WhatsApp sin pasar por la web. */
  http.post(
    url('/admin/orders'),
    staff(async ({ request }, u) => {
      const b = (await request.json()) as {
        lines: { variantId: string; quantity: number }[]
        address: ShippingAddress
        shipping: number
        discount: number
        paymentMethod?: string
        status: Extract<OrderStatus, 'ENVIADO_WHATSAPP' | 'CONFIRMADO'>
        internalNote?: string
      }
      const a = addressSchema.safeParse(b.address)
      if (!a.success) return fail(422, a.error.issues[0].message)
      if (!b.lines.length) return fail(422, 'Agrega al menos un producto.')
      const lines = []
      for (const l of b.lines) {
        const f = findVariant(l.variantId)
        if (!f) return fail(422, 'Hay un producto que ya no existe.')
        if (l.quantity < 1 || l.quantity > f.variant.stock)
          return fail(422, `${f.product.name} ${variantLabel(f.variant)}: hay ${f.variant.stock} unidades.`)
        lines.push({
          productId: f.product.id,
          variantId: f.variant.id,
          slug: f.product.slug,
          name: f.product.name,
          variantLabel: variantLabel(f.variant),
          quantity: l.quantity,
          unitPrice: f.variant.price,
        })
      }
      const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0)
      const discount = Math.min(Math.max(0, b.discount || 0), subtotal)
      const shipping = Math.max(0, b.shipping || 0)
      const now = new Date()
      const order: Order = {
        code: orderCode(++db.seq.order),
        status: 'ENVIADO_WHATSAPP',
        source: 'MANUAL',
        lines,
        subtotal,
        shipping,
        discount,
        total: subtotal - discount + shipping,
        address: a.data as ShippingAddress,
        paymentMethod: b.paymentMethod || undefined,
        internalNote: b.internalNote || undefined,
        history: [{ status: 'ENVIADO_WHATSAPP', at: now.toISOString(), by: u.name, note: 'Pedido manual' }],
        createdAt: now.toISOString(),
        expiresAt: new Date(now.getTime() + db.settings.reserveHours * 3_600_000).toISOString(),
      }
      lines.forEach((l) => moveStock(l.variantId, -l.quantity, `Reserva pedido ${order.code}`, u.name))
      if (b.status === 'CONFIRMADO') setStatus(order, 'CONFIRMADO', u.name)
      db.orders.push(order)
      save()
      return HttpResponse.json(order, { status: 201 })
    }),
  ),

  /* ---------- Productos ---------- */
  http.get(
    url('/admin/products'),
    staff(() => HttpResponse.json(db.products)),
  ),
  http.post(
    url('/admin/products'),
    admin(async ({ request }) => {
      const p = (await request.json()) as Product
      p.id = nextId('p')
      p.variants = p.variants.map((v) => ({ ...v, id: nextId(`${p.id}v`), stock: 0, lots: [] }))
      p.soldCount = 0
      p.createdAt = new Date().toISOString()
      const err = validateProduct(p)
      if (err) return fail(422, err)
      db.products.push(p)
      save()
      return HttpResponse.json(p, { status: 201 })
    }),
  ),
  http.put(
    url('/admin/products/:id'),
    admin(async ({ request, params }) => {
      const i = db.products.findIndex((x) => x.id === params.id)
      if (i < 0) return fail(404, 'No existe ese producto.')
      const prev = db.products[i]
      const b = (await request.json()) as Product
      // El stock y los lotes solo cambian desde Inventario.
      const variants = b.variants.map((v) => {
        const old = prev.variants.find((x) => x.id === v.id)
        return old
          ? { ...v, stock: old.stock, lots: old.lots }
          : { ...v, id: nextId(`${prev.id}v`), stock: 0, lots: [] }
      })
      const removed = prev.variants.filter((v) => !variants.some((x) => x.id === v.id))
      if (removed.some((v) => v.stock > 0))
        return fail(422, 'No puedes quitar una presentación que tiene stock. Ajusta el inventario primero.')
      const next = { ...b, id: prev.id, soldCount: prev.soldCount, createdAt: prev.createdAt, variants }
      const err = validateProduct(next)
      if (err) return fail(422, err)
      db.products[i] = next
      save()
      return HttpResponse.json(next)
    }),
  ),

  /* ---------- Inventario ---------- */
  http.get(
    url('/admin/inventory'),
    staff(() =>
      HttpResponse.json(
        db.products.flatMap<InventoryRow>((p) =>
          p.variants.map((variant) => ({
            productId: p.id,
            productName: p.name,
            categorySlug: p.categorySlug,
            variant,
          })),
        ),
      ),
    ),
  ),
  http.get(
    url('/admin/inventory/movements'),
    staff(() => HttpResponse.json(db.movements.slice(0, 300))),
  ),
  http.post(
    url('/admin/inventory/adjust'),
    staff(async ({ request }, u) => {
      const b = (await request.json()) as {
        variantId: string
        delta: number
        reason: string
        lot?: { code: string; expiresAt: string }
      }
      const f = findVariant(b.variantId)
      if (!f) return fail(404, 'No existe esa presentación.')
      if (!Number.isInteger(b.delta) || b.delta === 0)
        return fail(422, 'Escribe una cantidad distinta de cero.')
      if (!b.reason?.trim()) return fail(422, 'Indica el motivo del ajuste.')
      if (f.variant.stock + b.delta < 0)
        return fail(422, `Solo hay ${f.variant.stock} unidades para descontar.`)
      if (b.delta > 0 && b.lot?.code) {
        const existing = f.variant.lots.find((l) => l.code === b.lot!.code)
        if (existing) existing.quantity += b.delta
        else
          f.variant.lots.push({
            id: nextId('l'),
            code: b.lot.code.trim(),
            expiresAt: b.lot.expiresAt,
            quantity: b.delta,
          })
        f.variant.stock += b.delta
        logMovement(f.variant.id, b.delta, b.reason, u.name, b.lot.code)
      } else {
        moveStock(f.variant.id, b.delta, b.reason, u.name)
      }
      save()
      return HttpResponse.json(f.variant)
    }),
  ),

  /* ---------- Categorías y objetivos ---------- */
  http.put(
    url('/admin/categories'),
    admin(async ({ request }) => {
      const list = (await request.json()) as Category[]
      if (list.some((c) => !c.name.trim() || !/^[a-z0-9-]+$/.test(c.slug)))
        return fail(422, 'Cada categoría necesita nombre y una URL válida.')
      if (new Set(list.map((c) => c.slug)).size !== list.length)
        return fail(422, 'Hay dos categorías con la misma URL.')
      const orphan = db.products.find((p) => !list.some((c) => c.slug === p.categorySlug))
      if (orphan)
        return fail(
          422,
          `No puedes quitar la categoría de “${orphan.name}”. Cambia sus productos de categoría primero.`,
        )
      db.categories = list.map((c) => ({ ...c, id: c.id || nextId('c') }))
      save()
      return HttpResponse.json(db.categories)
    }),
  ),
  http.put(
    url('/admin/goals'),
    admin(async ({ request }) => {
      const list = (await request.json()) as Goal[]
      if (list.some((g) => !g.name.trim() || !/^[a-z0-9-]+$/.test(g.slug)))
        return fail(422, 'Cada objetivo necesita nombre y una URL válida.')
      if (new Set(list.map((g) => g.slug)).size !== list.length)
        return fail(422, 'Hay dos objetivos con la misma URL.')
      db.goals = list.map((g) => ({ ...g, id: g.id || nextId('g') }))
      const valid = new Set(db.goals.map((g) => g.slug))
      db.products.forEach((p) => (p.goalSlugs = p.goalSlugs.filter((g) => valid.has(g))))
      save()
      return HttpResponse.json(db.goals)
    }),
  ),

  /* ---------- Clientes ---------- */
  http.get(
    url('/admin/customers'),
    staff(() => HttpResponse.json(customers())),
  ),
  http.patch(
    url('/admin/customers/:id'),
    admin(async ({ request, params }) => {
      const u = db.users.find((x) => x.id === params.id && x.role === 'CLIENTE')
      if (!u) return fail(404, 'Solo se pueden desactivar clientes con cuenta.')
      u.active = ((await request.json()) as { active: boolean }).active
      if (!u.active && db.sessionUserId === u.id) db.sessionUserId = null
      save()
      return new HttpResponse(null, { status: 204 })
    }),
  ),

  /* ---------- Contenido, envíos, cupones, configuración ---------- */
  http.get(
    url('/admin/content'),
    staff(() => HttpResponse.json(db.content)),
  ),
  http.put(
    url('/admin/content'),
    admin(async ({ request }) => {
      const c = (await request.json()) as SiteContent
      if (c.promo && c.promo.active && c.promo.endsAt <= c.promo.startsAt)
        return fail(422, 'La promoción debe terminar después de empezar.')
      c.legal = c.legal.map((l) => {
        const prev = db.content.legal.find((x) => x.slug === l.slug)
        return prev && (prev.body !== l.body || prev.title !== l.title)
          ? { ...l, updatedAt: new Date().toISOString() }
          : l
      })
      db.content = c
      save()
      return HttpResponse.json(c)
    }),
  ),
  http.put(
    url('/admin/shipping-zones'),
    replaceAll<ShippingZone>('zones', (list) => {
      if (list.some((z) => !z.department || !(z.price >= 0) || !z.days.trim()))
        return 'Cada zona necesita departamento, tarifa y días estimados.'
      const keys = list.map((z) => `${z.department}|${(z.city ?? '').toLowerCase().trim()}`)
      return new Set(keys).size !== keys.length ? 'Hay dos tarifas para el mismo destino.' : null
    }),
  ),
  http.get(
    url('/admin/coupons'),
    admin(() => HttpResponse.json(db.coupons)),
  ),
  http.put(
    url('/admin/coupons'),
    replaceAll<Coupon>('coupons', (list) => {
      if (list.some((c) => !/^[A-Z0-9-]{3,20}$/.test(c.code)))
        return 'Los códigos llevan de 3 a 20 letras mayúsculas, números o guiones.'
      if (new Set(list.map((c) => c.code)).size !== list.length) return 'Hay dos cupones con el mismo código.'
      if (list.some((c) => c.type === 'PERCENT' && (c.value <= 0 || c.value > 90)))
        return 'El porcentaje debe estar entre 1 y 90.'
      if (list.some((c) => c.type === 'FIXED' && c.value <= 0))
        return 'El valor del cupón debe ser mayor a cero.'
      if (list.some((c) => c.endsAt <= c.startsAt)) return 'Cada cupón debe terminar después de empezar.'
      return null
    }),
  ),
  http.put(
    url('/admin/settings'),
    admin(async ({ request }) => {
      const s = (await request.json()) as Settings
      if (!/^57\d{10}$/.test(s.whatsapp))
        return fail(422, 'El WhatsApp va con indicativo 57 y 10 dígitos, sin espacios: 573001234567.')
      if (!(s.reserveHours >= 1 && s.reserveHours <= 168))
        return fail(422, 'La reserva debe durar entre 1 y 168 horas.')
      db.settings = s
      save()
      return HttpResponse.json(s)
    }),
  ),

  /* ---------- Usuarios del panel ---------- */
  http.get(
    url('/admin/users'),
    admin(() =>
      HttpResponse.json(db.users.filter((u) => u.role !== 'CLIENTE').map(({ password: _p, ...u }) => u)),
    ),
  ),
  http.post(
    url('/admin/users'),
    admin(async ({ request }) => {
      const b = (await request.json()) as {
        name: string
        email: string
        role: 'ADMIN' | 'VENDEDOR'
        password: string
      }
      const email = b.email.toLowerCase().trim()
      if (db.users.some((u) => u.email === email)) return fail(409, 'Ya existe un usuario con ese correo.')
      if (b.password.length < 8) return fail(422, 'La contraseña inicial necesita al menos 8 caracteres.')
      const u = {
        id: nextId('u'),
        name: b.name.trim(),
        email,
        role: b.role,
        password: b.password,
        active: true,
        createdAt: new Date().toISOString(),
      }
      db.users.push(u)
      save()
      const { password: _p, ...rest } = u
      return HttpResponse.json(rest, { status: 201 })
    }),
  ),
  http.patch(
    url('/admin/users/:id'),
    admin(async ({ request, params }, me) => {
      const u = db.users.find((x) => x.id === params.id && x.role !== 'CLIENTE')
      if (!u) return fail(404, 'No existe ese usuario.')
      if (u.id === me.id) return fail(422, 'No puedes cambiar tu propio rol ni desactivarte.')
      const b = (await request.json()) as { role?: 'ADMIN' | 'VENDEDOR'; active?: boolean }
      if (b.role) u.role = b.role
      if (b.active !== undefined) u.active = b.active
      save()
      return new HttpResponse(null, { status: 204 })
    }),
  ),
]
