import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { accountApi } from '@/api/account'
import { authApi } from '@/api/auth'
import { useAuth } from '@/store/auth'
import { db, resetDb } from './db'
import { server } from './server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())
beforeEach(async () => {
  resetDb()
  useAuth.getState().setSession(await authApi.login('cliente@healthydose.test', 'demo1234'))
})

describe('cuenta del cliente (backend simulado)', () => {
  it('lista solo los pedidos propios', async () => {
    const orders = await accountApi.orders()
    expect(orders.length).toBeGreaterThan(0)
    expect(orders.every((o) => db.orders.find((x) => x.code === o.code)?.userId === 'u3')).toBe(true)
    expect(orders[0]).not.toHaveProperty('internalNote')
  })

  it('guarda, edita y elimina direcciones', async () => {
    const a = await accountApi.saveAddress({
      label: 'Casa',
      fullName: 'Cliente de prueba',
      phone: '3001234567',
      department: 'Antioquia',
      city: 'Medellín',
      address: 'Calle 1 # 2-3',
    })
    await accountApi.saveAddress({ ...a, city: 'Envigado' })
    expect((await accountApi.addresses())[0].city).toBe('Envigado')
    await accountApi.deleteAddress(a.id)
    expect(await accountApi.addresses()).toHaveLength(0)
  })

  it('solo reseña pedidos entregados, una vez por producto', async () => {
    const orders = await accountApi.orders()
    const delivered = orders.find((o) => o.status === 'ENTREGADO')!
    const other = orders.find((o) => o.status !== 'ENTREGADO')!
    const body = { rating: 5, text: 'Llegó rápido y bien empacado.' }
    await accountApi.review({ orderCode: delivered.code, productId: delivered.lines[0].productId, ...body })
    await expect(
      accountApi.review({ orderCode: delivered.code, productId: delivered.lines[0].productId, ...body }),
    ).rejects.toBeTruthy()
    await expect(
      accountApi.review({ orderCode: other.code, productId: other.lines[0].productId, ...body }),
    ).rejects.toBeTruthy()
    expect(db.reviews).toHaveLength(1)
  })

  it('rechaza sin sesión', async () => {
    useAuth.getState().clear()
    db.sessionUserId = null
    await expect(accountApi.orders()).rejects.toBeTruthy()
  })
})
