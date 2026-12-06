import { describe, expect, it } from 'vitest'
import type { Order } from '@/types'
import { formatCOP, formatPhone, normalize } from './format'
import { buildWhatsAppMessage, waLink } from './whatsapp'

describe('formato', () => {
  it('formatea pesos sin decimales y con punto de miles', () => {
    expect(formatCOP(189900)).toBe('$189.900')
    expect(formatCOP(0)).toBe('$0')
  })
  it('busca sin tildes', () => {
    expect(normalize('  Proteína ')).toBe('proteina')
  })
  it('agrupa el celular colombiano', () => {
    expect(formatPhone('3001234567')).toBe('300 123 4567')
    expect(formatPhone('573001234567')).toBe('300 123 4567')
  })
})

describe('mensaje de WhatsApp', () => {
  const order: Order = {
    code: 'HD-00123',
    status: 'ENVIADO_WHATSAPP',
    source: 'WEB',
    history: [],
    expiresAt: '2026-12-07T10:00:00-05:00',
    lines: [
      {
        productId: 'p1',
        variantId: 'v1',
        slug: 'whey',
        name: 'Proteína Whey',
        variantLabel: 'Vainilla 2 lb',
        quantity: 1,
        unitPrice: 189900,
      },
      {
        productId: 'p2',
        variantId: 'v2',
        slug: 'vitc',
        name: 'Vitamina C 1000 mg',
        variantLabel: '60 tab',
        quantity: 2,
        unitPrice: 39900,
      },
    ],
    subtotal: 269700,
    shipping: 0,
    discount: 0,
    total: 269700,
    address: {
      fullName: 'Laura Gómez',
      phone: '3001234567',
      department: 'Antioquia',
      city: 'Medellín',
      address: 'Calle 10 # 20-30',
    },
    createdAt: '2026-12-05T10:00:00-05:00',
  }

  it('sigue el formato del plan y el total coincide', () => {
    expect(buildWhatsAppMessage(order)).toBe(
      [
        'Hola Healthy Dose, quiero hacer este pedido:',
        'Pedido HD-00123',
        '• 1 × Proteína Whey Vainilla 2 lb – $189.900',
        '• 2 × Vitamina C 1000 mg 60 tab – $79.800',
        'Subtotal: $269.700 · Envío: $0 · Total: $269.700',
        'Enviar a: Calle 10 # 20-30, Medellín, Antioquia',
        'A nombre de: Laura Gómez · 300 123 4567',
      ].join('\n'),
    )
  })

  it('codifica el texto en el enlace wa.me', () => {
    expect(waLink('Hola # 1', '573000000000')).toBe('https://wa.me/573000000000?text=Hola%20%23%201')
  })
})
