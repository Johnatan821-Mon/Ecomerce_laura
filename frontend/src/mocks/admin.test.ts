import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { adminApi } from '@/api/admin'
import { authApi } from '@/api/auth'
import { errorMessage } from '@/api/client'
import { useAuth } from '@/store/auth'
import { db, findVariant, resetDb } from './db'
import { server } from './server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

const loginAs = async (who: 'admin' | 'vendedor' | 'cliente') =>
  useAuth.getState().setSession(await authApi.login(`${who}@healthydose.test`, 'demo1234'))

beforeEach(async () => {
  resetDb()
  await loginAs('admin')
})

describe('panel administrativo (backend simulado)', () => {
  it('el cliente no entra al panel y el vendedor no cambia la configuración', async () => {
    await loginAs('cliente')
    await expect(adminApi.dashboard()).rejects.toBeTruthy()
    await loginAs('vendedor')
    expect(await adminApi.dashboard()).toHaveProperty('salesByDay')
    await expect(adminApi.saveSettings({ ...db.settings })).rejects.toBeTruthy()
    await expect(adminApi.coupons()).rejects.toBeTruthy()
  })

  it('respeta el flujo de estados y no deja datos a medias si lo rechaza', async () => {
    const o = db.orders.find((x) => x.status === 'CONFIRMADO')!
    await expect(adminApi.updateOrder(o.code, { status: 'DESPACHADO' })).rejects.toBeTruthy()
    const err = await adminApi.updateOrder(o.code, { status: 'PAGADO' }).catch((e) => e)
    expect(errorMessage(err)).toMatch(/forma de pago/)
    // Un pago con estado inválido en la misma petición no queda guardado.
    await expect(
      adminApi.updateOrder(o.code, { paymentMethod: 'Nequi', status: 'ENTREGADO' }),
    ).rejects.toBeTruthy()
    expect(db.orders.find((x) => x.code === o.code)!.paymentMethod).toBeUndefined()
    const paid = await adminApi.updateOrder(o.code, { paymentMethod: 'Nequi', status: 'PAGADO' })
    expect(paid.status).toBe('PAGADO')
    expect(paid.history.at(-1)?.status).toBe('PAGADO')
  })

  it('cancelar devuelve el stock reservado', async () => {
    const o = db.orders.find((x) => x.status === 'CONFIRMADO')!
    const line = o.lines[0]
    const before = findVariant(line.variantId)!.variant.stock
    await adminApi.updateOrder(o.code, { status: 'CANCELADO', note: 'El cliente desistió' })
    expect(findVariant(line.variantId)!.variant.stock).toBe(before + line.quantity)
  })

  it('ajusta inventario con lote y deja el movimiento registrado', async () => {
    const [row] = await adminApi.inventory()
    const before = row.variant.stock
    await adminApi.adjust({
      variantId: row.variant.id,
      delta: 12,
      reason: 'Compra a proveedor',
      lot: { code: 'L-TEST', expiresAt: '2030-01-31T23:59:59.000Z' },
    })
    const v = findVariant(row.variant.id)!.variant
    expect(v.stock).toBe(before + 12)
    expect(v.lots.find((l) => l.code === 'L-TEST')?.quantity).toBe(12)
    const [last] = await adminApi.movements()
    expect(last).toMatchObject({ delta: 12, reason: 'Compra a proveedor', lotCode: 'L-TEST' })
    await expect(
      adminApi.adjust({ variantId: v.id, delta: -(v.stock + 1), reason: 'Ajuste por conteo' }),
    ).rejects.toBeTruthy()
  })

  it('crea un pedido manual que descuenta stock', async () => {
    const v = findVariant('p7v1')!.variant
    const before = v.stock
    const o = await adminApi.createOrder({
      lines: [{ variantId: 'p7v1', quantity: 2 }],
      address: {
        fullName: 'Venta por WhatsApp',
        phone: '3009876543',
        department: 'Antioquia',
        city: 'Medellín',
        address: 'Calle 10 # 20-30',
      },
      shipping: 0,
      discount: 0,
      status: 'CONFIRMADO',
    })
    expect(o.source).toBe('MANUAL')
    expect(o.total).toBe(v.price * 2)
    expect(findVariant('p7v1')!.variant.stock).toBe(before - 2)
  })

  it('valida cupones y tarifas repetidas', async () => {
    const list = await adminApi.coupons()
    await expect(adminApi.saveCoupons([...list, { ...list[0], id: 'c-x' }])).rejects.toBeTruthy()
    const z = db.zones[0]
    await expect(adminApi.saveZones([...db.zones, { ...z, id: 'z-x' }])).rejects.toBeTruthy()
  })

  it('el administrador no puede quitarse su propio acceso', async () => {
    const me = useAuth.getState().user!
    await expect(adminApi.updateUser(me.id, { active: false })).rejects.toBeTruthy()
    const u = await adminApi.createUser({
      name: 'Nuevo vendedor',
      email: 'nuevo@healthydose.test',
      role: 'VENDEDOR',
      password: 'clave-segura',
    })
    await adminApi.updateUser(u.id, { active: false })
    useAuth.getState().clear()
    await expect(authApi.login('nuevo@healthydose.test', 'clave-segura')).rejects.toBeTruthy()
  })
})
