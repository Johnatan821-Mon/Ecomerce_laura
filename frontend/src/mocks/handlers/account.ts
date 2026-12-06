import { http, HttpResponse, type PathParams } from 'msw'
import type { CartLine, SavedAddress } from '@/types'
import { variantLabel } from '@/utils/catalog'
import { addressSchema, passwordRule } from '@/utils/validation'
import { db, expireOrders, findVariant, nextId, publicOrder, save } from '../db'
import type { MockUser } from '../data'
import { fail, sessionOf, url, userFrom } from '../http'

/** Envuelve un handler que exige sesión. */
const authed =
  <A extends { request: Request; params: PathParams }>(
    fn: (args: A, user: MockUser) => Response | Promise<Response>,
  ) =>
  (args: A) => {
    const user = userFrom(args.request)
    return user ? fn(args, user) : fail(401, 'Tu sesión terminó. Ingresa de nuevo.')
  }

const cartOf = (userId: string): CartLine[] =>
  (db.carts[userId] ?? []).flatMap(({ variantId, quantity }) => {
    const f = findVariant(variantId)
    if (!f || !f.product.active || f.variant.stock === 0) return []
    const { product: p, variant: v } = f
    return [
      {
        productId: p.id,
        variantId: v.id,
        slug: p.slug,
        name: p.name,
        variantLabel: variantLabel(v),
        image: p.images[0],
        unitPrice: v.price,
        previousPrice: v.previousPrice,
        quantity: Math.min(quantity, v.stock),
        maxQuantity: v.stock,
      },
    ]
  })

export const accountHandlers = [
  http.get(
    url('/me/orders'),
    authed((_, u) => {
      expireOrders()
      const list = db.orders
        .filter((o) => o.userId === u.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      return HttpResponse.json(list.map(publicOrder))
    }),
  ),
  http.get(
    url('/me/orders/:code'),
    authed(({ params }, u) => {
      const o = db.orders.find((x) => x.code === params.code && x.userId === u.id)
      return o ? HttpResponse.json(publicOrder(o)) : fail(404, 'No encontramos ese pedido en tu cuenta.')
    }),
  ),

  http.get(
    url('/me/addresses'),
    authed((_, u) => HttpResponse.json(db.addresses[u.id] ?? [])),
  ),
  http.post(
    url('/me/addresses'),
    authed(async ({ request }, u) => {
      const b = (await request.json()) as SavedAddress
      const p = addressSchema.safeParse(b)
      if (!p.success) return fail(422, p.error.issues[0].message)
      const a = { ...p.data, id: nextId('a'), label: b.label?.trim() || 'Dirección' } as SavedAddress
      db.addresses[u.id] = [...(db.addresses[u.id] ?? []), a]
      save()
      return HttpResponse.json(a, { status: 201 })
    }),
  ),
  http.put(
    url('/me/addresses/:id'),
    authed(async ({ request, params }, u) => {
      const b = (await request.json()) as SavedAddress
      const p = addressSchema.safeParse(b)
      if (!p.success) return fail(422, p.error.issues[0].message)
      const list = db.addresses[u.id] ?? []
      const i = list.findIndex((a) => a.id === params.id)
      if (i < 0) return fail(404, 'No encontramos esa dirección.')
      list[i] = { ...p.data, id: list[i].id, label: b.label?.trim() || list[i].label } as SavedAddress
      save()
      return HttpResponse.json(list[i])
    }),
  ),
  http.delete(
    url('/me/addresses/:id'),
    authed(({ params }, u) => {
      db.addresses[u.id] = (db.addresses[u.id] ?? []).filter((a) => a.id !== params.id)
      save()
      return new HttpResponse(null, { status: 204 })
    }),
  ),

  http.put(
    url('/me'),
    authed(async ({ request }, u) => {
      const b = (await request.json()) as { name: string; phone?: string }
      if (!b.name || b.name.trim().length < 3) return fail(422, 'Escribe tu nombre y apellido.')
      u.name = b.name.trim()
      u.phone = b.phone || undefined
      save()
      return HttpResponse.json(sessionOf(u).user)
    }),
  ),
  http.put(
    url('/me/password'),
    authed(async ({ request }, u) => {
      const b = (await request.json()) as { current: string; next: string }
      if (b.current !== u.password) return fail(422, 'La contraseña actual no coincide.')
      const p = passwordRule.safeParse(b.next)
      if (!p.success) return fail(422, p.error.issues[0].message)
      u.password = b.next
      save()
      return new HttpResponse(null, { status: 204 })
    }),
  ),

  http.get(
    url('/me/cart'),
    authed((_, u) => HttpResponse.json(cartOf(u.id))),
  ),
  http.put(
    url('/me/cart'),
    authed(async ({ request }, u) => {
      db.carts[u.id] = (await request.json()) as { variantId: string; quantity: number }[]
      save()
      return HttpResponse.json(cartOf(u.id))
    }),
  ),

  /** Reseñas: solo de productos de pedidos ENTREGADOS del propio cliente, una por producto y pedido. */
  http.get(
    url('/me/reviews'),
    authed((_, u) =>
      HttpResponse.json(
        db.reviews
          .filter((r) => db.orders.some((o) => o.code === r.orderCode && o.userId === u.id))
          .map((r) => ({ orderCode: r.orderCode, productId: r.productId })),
      ),
    ),
  ),
  http.post(
    url('/me/reviews'),
    authed(async ({ request }, u) => {
      const b = (await request.json()) as {
        orderCode: string
        productId: string
        rating: number
        text: string
      }
      const o = db.orders.find((x) => x.code === b.orderCode && x.userId === u.id)
      if (!o || o.status !== 'ENTREGADO')
        return fail(422, 'Solo puedes reseñar productos de pedidos entregados.')
      const line = o.lines.find((l) => l.productId === b.productId)
      if (!line) return fail(422, 'Ese producto no está en el pedido.')
      if (db.reviews.some((r) => r.orderCode === b.orderCode && r.productId === b.productId))
        return fail(409, 'Ya reseñaste este producto de ese pedido.')
      if (!(b.rating >= 1 && b.rating <= 5) || b.text.trim().length < 10)
        return fail(422, 'Elige de 1 a 5 estrellas y escribe al menos 10 caracteres.')
      db.reviews.unshift({
        id: nextId('r'),
        productId: b.productId,
        productName: line.name,
        orderCode: o.code,
        name: u.name.split(' ')[0],
        city: o.address.city,
        rating: b.rating,
        text: b.text.trim(),
        createdAt: new Date().toISOString(),
      })
      save()
      return new HttpResponse(null, { status: 201 })
    }),
  ),
]
