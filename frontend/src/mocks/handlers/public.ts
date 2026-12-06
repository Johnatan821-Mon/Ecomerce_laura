import { delay, http, HttpResponse } from 'msw'
import type { Order, OrderConflict, OrderDraft } from '@/types'
import { facetsOf, filterProducts, parseCatalogParams, sortProducts } from '@/utils/catalog'
import { PAGE_SIZE } from '@/utils/constants'
import { checkCoupon, computeTotals, shippingZoneFor } from '@/utils/pricing'
import { orderCode } from '@/utils/orders'
import { addressSchema, phoneCO } from '@/utils/validation'
import { db, expireOrders, findVariant, moveStock, nextId, publicOrder, save } from '../db'
import { fail, sessionOf, url, userFrom } from '../http'

const now = () => new Date()

export const publicHandlers = [
  http.get(url('/settings'), () => HttpResponse.json(db.settings)),
  http.get(url('/categories'), () => HttpResponse.json([...db.categories].sort((a, b) => a.order - b.order))),
  http.get(url('/goals'), () => HttpResponse.json([...db.goals].sort((a, b) => a.order - b.order))),
  http.get(url('/shipping-zones'), () => HttpResponse.json(db.zones)),

  http.get(url('/content'), () => {
    const c = db.content
    const promo =
      c.promo && c.promo.active && new Date(c.promo.startsAt) <= now() && new Date(c.promo.endsAt) > now()
        ? c.promo
        : null
    return HttpResponse.json({ ...c, promo })
  }),
  http.get(url('/content/legal/:slug'), ({ params }) => {
    const page = db.content.legal.find((l) => l.slug === params.slug)
    return page ? HttpResponse.json(page) : fail(404, 'No encontramos esa página.')
  }),
  http.get(url('/reviews'), ({ request }) => {
    const limit = Number(new URL(request.url).searchParams.get('limit') ?? 6)
    const productId = new URL(request.url).searchParams.get('producto')
    const list = db.reviews.filter((r) => !productId || r.productId === productId)
    return HttpResponse.json(list.slice(0, limit))
  }),

  http.get(url('/products'), async ({ request }) => {
    await delay(150)
    const sp = new URL(request.url).searchParams
    const p = parseCatalogParams(sp)
    const pageSize = Number(sp.get('limite')) || PAGE_SIZE
    const base = filterProducts(db.products, { ...p, marcas: [], min: undefined, max: undefined })
    const list = sortProducts(filterProducts(db.products, p), p.orden)
    const start = (p.pagina - 1) * pageSize
    return HttpResponse.json({
      items: list.slice(start, start + pageSize),
      total: list.length,
      page: p.pagina,
      pageSize,
      facets: facetsOf(base),
    })
  }),
  http.post(url('/products/lookup'), async ({ request }) => {
    const { ids } = (await request.json()) as { ids: string[] }
    return HttpResponse.json(db.products.filter((p) => ids.includes(p.id) && p.active))
  }),
  http.get(url('/products/:slug'), async ({ params }) => {
    await delay(120)
    const p = db.products.find((x) => x.slug === params.slug && x.active)
    if (!p) return fail(404, 'No encontramos ese producto. Puede que ya no esté disponible.')
    const related = sortProducts(
      db.products.filter(
        (x) =>
          x.active &&
          x.id !== p.id &&
          (x.categorySlug === p.categorySlug || x.goalSlugs.some((g) => p.goalSlugs.includes(g))),
      ),
      'destacados',
    ).slice(0, 4)
    return HttpResponse.json({ ...p, related })
  }),

  http.post(url('/coupons/validate'), async ({ request }) => {
    const { code, subtotal } = (await request.json()) as { code: string; subtotal: number }
    const coupon = db.coupons.find((c) => c.code === code.trim().toUpperCase())
    const check = checkCoupon(coupon, subtotal)
    return check.ok
      ? HttpResponse.json({ code: coupon!.code, discount: check.discount })
      : fail(422, check.reason)
  }),

  /** Registra el pedido: revalida precios y stock, reserva el stock y devuelve el código. */
  http.post(url('/orders'), async ({ request }) => {
    await delay(300)
    const draft = (await request.json()) as OrderDraft
    if (!draft.acceptTerms || !draft.acceptData)
      return fail(422, 'Acepta los términos y el tratamiento de datos.')
    const addr = addressSchema.safeParse(draft.address)
    if (!addr.success) return fail(422, addr.error.issues[0].message)
    if (!draft.lines.length) return fail(422, 'El carrito está vacío.')

    const conflict: OrderConflict['lines'] = []
    let outOfStock = false
    const lines = draft.lines.map((l) => {
      const f = findVariant(l.variantId)
      if (!f || !f.product.active) {
        conflict.push({ variantId: l.variantId, price: l.unitPrice, stock: 0 })
        outOfStock = true
        return null
      }
      if (f.variant.stock < l.quantity) outOfStock = true
      if (f.variant.price !== l.unitPrice || f.variant.stock < l.quantity)
        conflict.push({ variantId: l.variantId, price: f.variant.price, stock: f.variant.stock })
      return { f, quantity: l.quantity }
    })
    if (conflict.length) {
      const body: OrderConflict = outOfStock
        ? {
            code: 'OUT_OF_STOCK',
            message: 'Algunos productos ya no tienen las unidades que pediste. Ajustamos tu carrito.',
            lines: conflict,
          }
        : {
            code: 'PRICE_CHANGED',
            message: 'Cambió el precio de algunos productos. Revisa el resumen antes de enviar.',
            lines: conflict,
          }
      return HttpResponse.json(body, { status: 409 })
    }

    const orderLines = lines.map((x) => {
      const { product, variant } = x!.f
      return {
        productId: product.id,
        variantId: variant.id,
        slug: product.slug,
        name: product.name,
        variantLabel: [variant.flavor, variant.size].filter(Boolean).join(' · '),
        quantity: x!.quantity,
        unitPrice: variant.price,
      }
    })
    const subtotal = orderLines.reduce((s, l) => s + l.unitPrice * l.quantity, 0)
    let discount = 0
    let couponCode: string | undefined
    if (draft.couponCode) {
      const coupon = db.coupons.find((c) => c.code === draft.couponCode!.toUpperCase())
      const check = checkCoupon(coupon, subtotal)
      if (!check.ok) return fail(422, check.reason)
      discount = check.discount
      couponCode = coupon!.code
      coupon!.uses++
    }
    const a = addr.data
    const zone = shippingZoneFor(db.zones, a.department, a.city)
    const totals = computeTotals({ subtotal, zone, discount, freeShippingFrom: db.settings.freeShippingFrom })
    const user = userFrom(request)
    const created = now()
    const order: Order = {
      code: orderCode(++db.seq.order),
      status: 'ENVIADO_WHATSAPP',
      source: 'WEB',
      userId: user?.id,
      lines: orderLines,
      subtotal,
      // Sin tarifa configurada para la ciudad, el envío se acuerda por WhatsApp.
      shipping: totals.shipping ?? 0,
      discount,
      total: totals.total,
      couponCode,
      address: {
        ...a,
        email: a.email || undefined,
        document: a.document || undefined,
        neighborhood: a.neighborhood || undefined,
        notes: a.notes || undefined,
      },
      history: [{ status: 'ENVIADO_WHATSAPP', at: created.toISOString(), by: user?.name ?? 'Cliente' }],
      createdAt: created.toISOString(),
      expiresAt: new Date(created.getTime() + db.settings.reserveHours * 3_600_000).toISOString(),
    }
    orderLines.forEach((l) => moveStock(l.variantId, -l.quantity, `Reserva pedido ${order.code}`, 'Sistema'))
    db.orders.push(order)
    if (user) db.carts[user.id] = []
    save()
    return HttpResponse.json(publicOrder(order), { status: 201 })
  }),

  /** Seguimiento sin cuenta: código + celular del pedido (en el cuerpo, no en la URL). */
  http.post(url('/orders/track'), async ({ request }) => {
    expireOrders()
    const { code, phone } = (await request.json()) as { code: string; phone: string }
    const p = phoneCO.safeParse(phone)
    const o = db.orders.find((x) => x.code === code.trim().toUpperCase())
    if (!o || !p.success || o.address.phone.replace(/\D/g, '') !== p.data)
      return fail(
        404,
        'No encontramos un pedido con ese código y ese celular. Revisa los datos del mensaje de WhatsApp.',
      )
    return HttpResponse.json(publicOrder(o))
  }),

  /* ---------- Autenticación ---------- */
  http.post(url('/auth/login'), async ({ request }) => {
    await delay(200)
    const { email, password } = (await request.json()) as { email: string; password: string }
    const u = db.users.find((x) => x.email === email.toLowerCase().trim() && x.password === password)
    if (!u) return fail(401, 'Correo o contraseña incorrectos.')
    if (!u.active) return fail(403, 'Esta cuenta está desactivada. Escríbenos por WhatsApp.')
    db.sessionUserId = u.id
    save()
    return HttpResponse.json(sessionOf(u))
  }),
  http.post(url('/auth/register'), async ({ request }) => {
    await delay(200)
    const b = (await request.json()) as { name: string; email: string; phone?: string; password: string }
    const email = b.email.toLowerCase().trim()
    if (db.users.some((u) => u.email === email))
      return fail(409, 'Ya hay una cuenta con ese correo. Ingresa o recupera tu contraseña.')
    const u = {
      id: nextId('u'),
      name: b.name.trim(),
      email,
      phone: b.phone || undefined,
      role: 'CLIENTE' as const,
      password: b.password,
      active: true,
      createdAt: now().toISOString(),
    }
    db.users.push(u)
    db.sessionUserId = u.id
    save()
    return HttpResponse.json(sessionOf(u), { status: 201 })
  }),
  http.post(url('/auth/forgot-password'), async ({ request }) => {
    await delay(200)
    const { email } = (await request.json()) as { email: string }
    const u = db.users.find((x) => x.email === email.toLowerCase().trim() && x.active)
    if (u) {
      const token = crypto.randomUUID()
      const expiresAt = new Date(now().getTime() + 60 * 60_000).toISOString()
      db.resetTokens = [...(db.resetTokens ?? []), { token, userId: u.id, expiresAt, used: false }]
      save()
      // Sin correo en la demo: el enlace queda en la consola del navegador para probar el flujo.
      console.info(`[demo] Enlace para restablecer la contraseña de ${u.email}: ${location.origin}/restablecer#token=${token}`)
    }
    // Siempre la misma respuesta: no revela si el correo existe.
    return new HttpResponse(null, { status: 204 })
  }),
  http.post(url('/auth/reset-password'), async ({ request }) => {
    await delay(200)
    const { token, password } = (await request.json()) as { token: string; password: string }
    const t = db.resetTokens?.find((x) => x.token === token)
    const u = t && db.users.find((x) => x.id === t.userId)
    if (!t || !u || t.used || new Date(t.expiresAt) < now())
      return fail(422, 'El enlace no es válido o ya venció. Solicita uno nuevo.')
    t.used = true
    u.password = password
    if (db.sessionUserId === u.id) db.sessionUserId = null
    save()
    return new HttpResponse(null, { status: 204 })
  }),
  http.post(url('/auth/refresh'), () => {
    const u = db.users.find((x) => x.id === db.sessionUserId && x.active)
    return u ? HttpResponse.json(sessionOf(u)) : new HttpResponse(null, { status: 401 })
  }),
  http.post(url('/auth/logout'), () => {
    db.sessionUserId = null
    save()
    return new HttpResponse(null, { status: 204 })
  }),
]
