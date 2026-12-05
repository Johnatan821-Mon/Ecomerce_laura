import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import axios from 'axios'
import { storeApi } from '@/api/catalog'
import type { OrderConflict, OrderDraft } from '@/types'
import { db, findVariant, resetDb } from './db'
import { server } from './server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())
beforeEach(() => resetDb())

const address = {
  fullName: 'Laura Gómez',
  phone: '300 123 4567',
  department: 'Antioquia',
  city: 'Medellín',
  address: 'Calle 10 # 20-30',
}
const draft = (
  variantId: string,
  quantity: number,
  unitPrice: number,
  extra: Partial<OrderDraft> = {},
): OrderDraft => ({
  lines: [{ variantId, quantity, unitPrice }],
  address,
  acceptTerms: true,
  acceptData: true,
  ...extra,
})

describe('flujo del pedido por WhatsApp (backend simulado)', () => {
  it('registra el pedido, reserva stock y calcula envío por ciudad', async () => {
    const { variant } = findVariant('p7v1')!
    const before = variant.stock
    const order = await storeApi.createOrder(draft('p7v1', 2, variant.price))
    expect(order.code).toMatch(/^HD-\d{5}$/)
    expect(order.status).toBe('ENVIADO_WHATSAPP')
    expect(order.shipping).toBe(9000)
    expect(order.total).toBe(variant.price * 2 + 9000)
    expect(findVariant('p7v1')!.variant.stock).toBe(before - 2)
    expect(order.address.phone).toBe('3001234567')
  })

  it('aplica envío gratis y cupón con el mismo cálculo de la web', async () => {
    const order = await storeApi.createOrder(draft('p1v1', 2, 189900, { couponCode: 'bienvenida' }))
    expect(order.discount).toBe(Math.round(379800 * 0.1))
    expect(order.shipping).toBe(0)
    expect(order.total).toBe(379800 - order.discount)
  })

  it('responde 409 si cambió el precio o no alcanza el stock', async () => {
    const price = await storeApi.createOrder(draft('p7v1', 1, 1000)).catch((e) => e)
    expect(axios.isAxiosError(price) && (price.response?.data as OrderConflict).code).toBe('PRICE_CHANGED')
    const stock = await storeApi.createOrder(draft('p1v2', 99, 189900)).catch((e) => e)
    expect(axios.isAxiosError(stock) && (stock.response?.data as OrderConflict).code).toBe('OUT_OF_STOCK')
  })

  it('exige aceptar términos y datos', async () => {
    const r = await storeApi.createOrder(draft('p7v1', 1, 39900, { acceptData: false })).catch((e) => e)
    expect(axios.isAxiosError(r) && r.response?.status).toBe(422)
  })

  it('sigue el pedido solo con el celular correcto', async () => {
    const order = await storeApi.createOrder(draft('p7v1', 1, 39900))
    await expect(storeApi.track(order.code, '3001234567')).resolves.toMatchObject({ code: order.code })
    await expect(storeApi.track(order.code, '3109999999')).rejects.toBeTruthy()
  })

  it('vence pedidos sin confirmar y libera el stock', async () => {
    const before = findVariant('p7v1')!.variant.stock
    const order = await storeApi.createOrder(draft('p7v1', 3, 39900))
    db.orders.find((o) => o.code === order.code)!.expiresAt = new Date(Date.now() - 1000).toISOString()
    const tracked = await storeApi.track(order.code, '3001234567')
    expect(tracked.status).toBe('VENCIDO')
    expect(findVariant('p7v1')!.variant.stock).toBe(before)
  })
})
