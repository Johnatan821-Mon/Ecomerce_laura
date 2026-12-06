import { describe, expect, it } from 'vitest'
import { seedProducts } from '@/mocks/data'
import type { Coupon, ShippingZone } from '@/types'
import { filterProducts, parseCatalogParams, sortProducts, toSearchParams, minPrice } from './catalog'
import { canMoveTo, isExpired } from './orders'
import { checkCoupon, computeTotals, shippingZoneFor } from './pricing'
import { addressSchema, checkoutSchema, phoneCO } from './validation'

const products = seedProducts()
const base = { marcas: [], stock: false, q: '' }

describe('catálogo', () => {
  it('lee y escribe los filtros de la URL', () => {
    const p = parseCatalogParams(
      new URLSearchParams(
        'objetivo=descanso&marca=Marca%20A,Marca%20B&stock=1&orden=precio-asc&pagina=2&q=prote',
      ),
    )
    expect(p).toMatchObject({
      objetivo: 'descanso',
      marcas: ['Marca A', 'Marca B'],
      stock: true,
      orden: 'precio-asc',
      pagina: 2,
      q: 'prote',
    })
    expect(toSearchParams(p).toString()).toBe(
      'objetivo=descanso&marca=Marca+A%2CMarca+B&stock=1&orden=precio-asc&q=prote&pagina=2',
    )
    expect(parseCatalogParams(new URLSearchParams('orden=raro&pagina=-3')).orden).toBe('destacados')
  })

  it('busca sin tildes', () => {
    const r = filterProducts(products, { ...base, q: 'proteina' })
    expect(r.map((x) => x.name)).toContain('Proteína Whey')
  })

  it('filtra por categoría, objetivo, stock y precio', () => {
    expect(
      filterProducts(products, { ...base, cat: 'vitaminas' }).every((p) => p.categorySlug === 'vitaminas'),
    ).toBe(true)
    expect(
      filterProducts(products, { ...base, objetivo: 'descanso' }).every((p) =>
        p.goalSlugs.includes('descanso'),
      ),
    ).toBe(true)
    expect(filterProducts(products, { ...base, stock: true }).some((p) => p.name === 'Melatonina')).toBe(
      false,
    )
    expect(filterProducts(products, { ...base, max: 20000 }).every((p) => minPrice(p) <= 20000)).toBe(true)
  })

  it('ordena por precio y deja agotados al final en destacados', () => {
    const asc = sortProducts(products, 'precio-asc')
    expect(minPrice(asc[0])).toBeLessThanOrEqual(minPrice(asc[1]))
    const featured = sortProducts(products, 'destacados')
    expect(featured.at(-1)!.variants.every((v) => v.stock === 0)).toBe(true)
  })
})

describe('envío y cupones', () => {
  const zones: ShippingZone[] = [
    { id: '1', department: 'Antioquia', city: 'Medellín', price: 9000, days: '1 día' },
    { id: '2', department: 'Antioquia', price: 12000, days: '2 días' },
  ]
  it('usa la tarifa de la ciudad y si no la del departamento', () => {
    expect(shippingZoneFor(zones, 'antioquia', 'medellin')?.price).toBe(9000)
    expect(shippingZoneFor(zones, 'Antioquia', 'Rionegro')?.price).toBe(12000)
    expect(shippingZoneFor(zones, 'Meta', 'Villavicencio')).toBeUndefined()
  })
  it('envío gratis desde el monto configurado, después del descuento', () => {
    expect(
      computeTotals({ subtotal: 210000, discount: 20000, zone: zones[0], freeShippingFrom: 200000 }),
    ).toMatchObject({
      shipping: 9000,
      total: 199000,
      missingForFree: 10000,
    })
    expect(computeTotals({ subtotal: 250000, zone: zones[0], freeShippingFrom: 200000 }).shipping).toBe(0)
    expect(computeTotals({ subtotal: 50000, freeShippingFrom: 0 }).shipping).toBeNull()
  })
  const coupon: Coupon = {
    id: 'c',
    code: 'X',
    type: 'PERCENT',
    value: 10,
    startsAt: '2026-01-01T00:00:00Z',
    endsAt: '2026-12-31T00:00:00Z',
    maxUses: 2,
    uses: 0,
    minAmount: 50000,
    active: true,
  }
  it('valida vigencia, usos y monto mínimo', () => {
    const d = new Date('2026-06-01T00:00:00Z')
    expect(checkCoupon(coupon, 100000, d)).toEqual({ ok: true, discount: 10000 })
    expect(checkCoupon(coupon, 40000, d).ok).toBe(false)
    expect(checkCoupon({ ...coupon, uses: 2 }, 100000, d).ok).toBe(false)
    expect(checkCoupon(coupon, 100000, new Date('2027-01-02')).ok).toBe(false)
  })
})

describe('pedidos y validación', () => {
  it('respeta el flujo de estados', () => {
    expect(canMoveTo('ENVIADO_WHATSAPP', 'CONFIRMADO')).toBe(true)
    expect(canMoveTo('DESPACHADO', 'CANCELADO')).toBe(false)
    expect(isExpired({ status: 'ENVIADO_WHATSAPP', expiresAt: '2020-01-01' })).toBe(true)
    expect(isExpired({ status: 'CONFIRMADO', expiresAt: '2020-01-01' })).toBe(false)
  })
  it('valida celular y dirección colombianos', () => {
    expect(phoneCO.parse('+57 300 123 4567')).toBe('3001234567')
    expect(phoneCO.safeParse('6041234567').success).toBe(false)
    const ok = addressSchema.safeParse({
      fullName: 'Laura Gómez',
      phone: '3001234567',
      department: 'Antioquia',
      city: 'Medellín',
      address: 'Calle 10 # 20-30',
    })
    expect(ok.success).toBe(true)
    const bad = checkoutSchema.safeParse({ ...ok.data, acceptTerms: false, acceptData: true })
    expect(bad.success).toBe(false)
  })
})
