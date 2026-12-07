import type {
  Category,
  Coupon,
  Goal,
  Order,
  OrderLine,
  OrderStatus,
  Product,
  ProductTag,
  Settings,
  ShippingZone,
  SiteContent,
  User,
  Variant,
} from '../types/index.ts'
import { catalogoVitaminas } from './catalogo-vitaminas.ts'

/**
 * Datos de ejemplo para avanzar sin backend. Categorías y objetivos son los supuestos provisionales
 * del plan (§1). Productos, tarifas y pedidos son ficticios; no hay reseñas inventadas ni números
 * de registro INVIMA reales: los productos muestran un registro "pendiente" hasta que el cliente lo dé.
 */

export const PENDING = 'Texto pendiente del cliente.'
export const INVIMA_PENDING = 'Pendiente del cliente'

export const categories: Category[] = [
  { id: 'c1', name: 'Suplementos', slug: 'suplementos', order: 1, requiresInvima: true },
  { id: 'c2', name: 'Vitaminas', slug: 'vitaminas', order: 2, requiresInvima: true },
  { id: 'c3', name: 'Proteína y deporte', slug: 'proteina-y-deporte', order: 3, requiresInvima: true },
  { id: 'c4', name: 'Snacks saludables', slug: 'snacks-saludables', order: 4, requiresInvima: false },
  { id: 'c5', name: 'Bebidas e infusiones', slug: 'bebidas-e-infusiones', order: 5, requiresInvima: false },
  {
    id: 'c6',
    name: 'Cuidado personal natural',
    slug: 'cuidado-personal-natural',
    order: 6,
    requiresInvima: false,
  },
]

export const goals: Goal[] = [
  { id: 'g1', name: 'Energía', slug: 'energia', order: 1 },
  { id: 'g2', name: 'Descanso', slug: 'descanso', order: 2 },
  { id: 'g3', name: 'Defensas', slug: 'defensas', order: 3 },
  { id: 'g4', name: 'Rendimiento deportivo', slug: 'rendimiento-deportivo', order: 4 },
  { id: 'g5', name: 'Piel y cabello', slug: 'piel-y-cabello', order: 5 },
  { id: 'g6', name: 'Control de peso', slug: 'control-de-peso', order: 6 },
]

type Seed = [
  name: string,
  cat: string,
  goals: string[],
  brand: string,
  variants: [flavor: string | undefined, size: string, price: number, stock: number, prev?: number][],
  tags?: ProductTag[],
]

const seeds: Seed[] = [
  [
    'Proteína Whey',
    'proteina-y-deporte',
    ['rendimiento-deportivo'],
    'Marca A',
    [
      ['Vainilla', '2 lb', 189900, 12],
      ['Chocolate', '2 lb', 189900, 3],
      ['Vainilla', '5 lb', 389900, 6],
    ],
    ['MAS_VENDIDO'],
  ],
  [
    'Proteína vegetal',
    'proteina-y-deporte',
    ['rendimiento-deportivo'],
    'Marca B',
    [['Cacao', '1 kg', 159900, 8]],
    ['NUEVO'],
  ],
  [
    'Creatina monohidratada',
    'proteina-y-deporte',
    ['rendimiento-deportivo'],
    'Marca A',
    [[undefined, '300 g', 119900, 20]],
    ['MAS_VENDIDO'],
  ],
  [
    'Pre-entreno',
    'proteina-y-deporte',
    ['energia', 'rendimiento-deportivo'],
    'Marca C',
    [['Frutos rojos', '300 g', 139900, 4, 154900]],
    ['OFERTA'],
  ],
  [
    'Electrolitos en polvo',
    'proteina-y-deporte',
    ['rendimiento-deportivo'],
    'Marca B',
    [['Limón', '20 sobres', 59900, 30]],
  ],
  ['BCAA', 'proteina-y-deporte', ['rendimiento-deportivo'], 'Marca C', [['Mango', '250 g', 99900, 0]]],
  [
    'Vitamina C 1000 mg',
    'vitaminas',
    ['defensas'],
    'Marca B',
    [
      [undefined, '60 tabletas', 39900, 40],
      [undefined, '120 tabletas', 69900, 15],
    ],
    ['NUEVO'],
  ],
  ['Vitamina D3', 'vitaminas', ['defensas'], 'Marca A', [[undefined, '90 cápsulas blandas', 54900, 25]]],
  ['Complejo B', 'vitaminas', ['energia'], 'Marca D', [[undefined, '60 tabletas', 45900, 18]]],
  [
    'Multivitamínico',
    'vitaminas',
    ['energia', 'defensas'],
    'Marca A',
    [[undefined, '60 tabletas', 79900, 22]],
    ['MAS_VENDIDO'],
  ],
  ['Biotina', 'vitaminas', ['piel-y-cabello'], 'Marca D', [[undefined, '60 cápsulas', 49900, 2]]],
  [
    'Magnesio',
    'suplementos',
    ['descanso'],
    'Marca B',
    [[undefined, '90 cápsulas', 52900, 14, 61900]],
    ['OFERTA'],
  ],
  [
    'Colágeno hidrolizado',
    'suplementos',
    ['piel-y-cabello'],
    'Marca C',
    [
      ['Natural', '500 g', 99900, 16],
      ['Frutos rojos', '500 g', 104900, 9],
    ],
    ['MAS_VENDIDO'],
  ],
  ['Omega 3', 'suplementos', ['defensas'], 'Marca A', [[undefined, '120 cápsulas blandas', 89900, 11]]],
  ['Melatonina', 'suplementos', ['descanso'], 'Marca D', [[undefined, '60 tabletas', 42900, 0]]],
  ['Ashwagandha', 'suplementos', ['descanso'], 'Marca B', [[undefined, '60 cápsulas', 64900, 7]], ['NUEVO']],
  ['Fibra en polvo', 'suplementos', ['control-de-peso'], 'Marca C', [[undefined, '300 g', 46900, 13]]],
  [
    'Barra de proteína',
    'snacks-saludables',
    ['rendimiento-deportivo'],
    'Marca E',
    [
      ['Chocolate', 'Caja x 12', 84900, 10],
      ['Maní', 'Caja x 12', 84900, 5],
    ],
    ['MAS_VENDIDO'],
  ],
  [
    'Mantequilla de maní',
    'snacks-saludables',
    ['rendimiento-deportivo'],
    'Marca E',
    [[undefined, '340 g', 24900, 35]],
  ],
  [
    'Granola sin azúcar añadida',
    'snacks-saludables',
    ['control-de-peso'],
    'Marca F',
    [[undefined, '500 g', 29900, 20]],
    ['NUEVO'],
  ],
  ['Chips de plátano horneados', 'snacks-saludables', [], 'Marca F', [['Sal marina', '150 g', 12900, 40]]],
  ['Mix de frutos secos', 'snacks-saludables', ['energia'], 'Marca E', [[undefined, '400 g', 38900, 12]]],
  ['Té verde', 'bebidas-e-infusiones', ['energia'], 'Marca G', [[undefined, '20 bolsitas', 14900, 50]]],
  [
    'Infusión de manzanilla',
    'bebidas-e-infusiones',
    ['descanso'],
    'Marca G',
    [[undefined, '20 bolsitas', 11900, 45]],
  ],
  ['Bebida de avena', 'bebidas-e-infusiones', [], 'Marca F', [['Original', '1 L', 13900, 24]]],
  ['Kombucha', 'bebidas-e-infusiones', [], 'Marca H', [['Jengibre', '355 ml', 9900, 0]], ['NUEVO']],
  ['Cacao en polvo', 'bebidas-e-infusiones', ['energia'], 'Marca G', [[undefined, '250 g', 27900, 15]]],
  [
    'Jabón de avena',
    'cuidado-personal-natural',
    ['piel-y-cabello'],
    'Marca H',
    [[undefined, '120 g', 15900, 30]],
  ],
  [
    'Shampoo sólido',
    'cuidado-personal-natural',
    ['piel-y-cabello'],
    'Marca H',
    [['Romero', '80 g', 32900, 9]],
  ],
  [
    'Desodorante natural',
    'cuidado-personal-natural',
    [],
    'Marca H',
    [[undefined, '60 g', 26900, 6, 29900]],
    ['OFERTA'],
  ],
  [
    'Aceite de coco',
    'cuidado-personal-natural',
    ['piel-y-cabello'],
    'Marca F',
    [[undefined, '250 ml', 23900, 18]],
  ],
]

const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

const day = 86_400_000
const iso = (msFromNow: number) => new Date(Date.now() + msFromNow).toISOString()
const requiresInvima = (cat: string) => categories.find((c) => c.slug === cat)?.requiresInvima ?? false

/**
 * Productos ficticios (Marca A, Marca B…). Ya no se muestran en la tienda: solo los usan las pruebas
 * automáticas, que necesitan stock y precios fijos. La tienda usa catalogProducts().
 */
export function seedProducts(): Product[] {
  return seeds.map(([name, cat, goalSlugs, brand, vs, tags = []], i) => {
    const id = `p${i + 1}`
    const variants: Variant[] = vs.map(([flavor, size, price, stock, prev], j) => ({
      id: `${id}v${j + 1}`,
      sku: `HD-${String(i + 1).padStart(3, '0')}-${j + 1}`,
      flavor,
      size,
      price,
      previousPrice: prev,
      stock,
      weightGrams: 300,
      lots:
        stock > 0
          ? [
              {
                id: `${id}v${j + 1}l1`,
                code: `L${2600 + i}${j}`,
                expiresAt: iso((40 + i * 23) * day),
                quantity: stock,
              },
            ]
          : [],
    }))
    return {
      id,
      slug: slugify(name),
      name,
      brand,
      categorySlug: cat,
      goalSlugs,
      description: PENDING,
      benefits: [],
      usage: PENDING,
      ingredients: PENDING,
      warnings: PENDING,
      invima: requiresInvima(cat) ? INVIMA_PENDING : undefined,
      servingSize: cat === 'proteina-y-deporte' && i === 0 ? '1 scoop (30 g)' : undefined,
      nutrition:
        i === 0
          ? [
              { label: 'Calorías', amount: '120 kcal' },
              { label: 'Proteína', amount: '24 g', dailyValue: '48 %' },
              { label: 'Carbohidratos', amount: '3 g', dailyValue: '1 %' },
              { label: 'Azúcares', amount: '1 g', indent: true },
              { label: 'Grasa total', amount: '1,5 g', dailyValue: '2 %' },
            ]
          : undefined,
      images: [],
      tags,
      variants,
      active: true,
      featured: tags.includes('MAS_VENDIDO'),
      soldCount: tags.includes('MAS_VENDIDO') ? 120 - i : 40 - i,
      createdAt: iso(-(seeds.length - i) * 4 * day),
    }
  })
}

/**
 * Catálogo real de vitaminas (fichas de las páginas oficiales de cada marca, ver docs/catalogo/).
 * Activos, con INVIMA pendiente y el precio sugerido de docs/catalogo/precios.json (mercado colombiano).
 * Stock inicial de 1 unidad por presentación (ver INITIAL_STOCK). Una variante por presentación.
 */
/** Precio provisional de las primeras versiones del catálogo; las bases guardadas con él se actualizan. */
export const CATALOG_PRICE_PENDING = 1

/**
 * Stock inicial del catálogo: 1 unidad por presentación, en un lote "INICIAL" que vence en un año.
 * El cliente ajusta cantidades y vencimientos reales en el panel (Inventario).
 */
export const INITIAL_STOCK = 1
export const INITIAL_LOT_CODE = 'INICIAL'
export const initialLot = (variantId: string) => ({
  id: `${variantId}l0`,
  code: INITIAL_LOT_CODE,
  expiresAt: iso(365 * day),
  quantity: INITIAL_STOCK,
})

export function catalogProducts(): Product[] {
  return catalogoVitaminas.map((e, i) => {
    const id = `cv${i + 1}`
    const sizes = e.sizes.length ? e.sizes : ['Ver etiqueta']
    return {
      id,
      slug: e.slug,
      name: e.name,
      brand: e.brand,
      categorySlug: e.categorySlug,
      goalSlugs: e.goalSlugs,
      description: e.description,
      benefits: e.benefits,
      usage: e.usage,
      ingredients: e.ingredients,
      warnings: e.warnings,
      invima: requiresInvima(e.categorySlug) ? INVIMA_PENDING : undefined,
      servingSize: e.servingSize,
      nutrition: e.nutrition,
      images: e.images,
      tags: [],
      variants: sizes.map((size, j) => ({
        id: `${id}v${j + 1}`,
        sku: `HD-V${String(i + 1).padStart(3, '0')}-${j + 1}`,
        size,
        price: e.prices[j] ?? CATALOG_PRICE_PENDING,
        stock: INITIAL_STOCK,
        weightGrams: 300,
        lots: [initialLot(`${id}v${j + 1}`)],
      })),
      active: true,
      featured: false,
      soldCount: 0,
      createdAt: iso(-(catalogoVitaminas.length - i) * 60_000),
    }
  })
}

export const seedSettings: Settings = {
  whatsapp: '573000000000',
  hours: 'Horario pendiente del cliente',
  email: 'pedidos@ejemplo.test',
  phone: '300 000 0000',
  city: 'Ciudad pendiente',
  instagram: '',
  facebook: '',
  tiktok: '',
  freeShippingFrom: 200000,
  reserveHours: 48,
}

/** Tarifas de EJEMPLO: las define el cliente con su transportadora (plan §8). */
export const seedZones: ShippingZone[] = [
  { id: 'z1', department: 'Antioquia', city: 'Medellín', price: 9000, days: '1 a 2 días hábiles' },
  { id: 'z2', department: 'Antioquia', price: 12000, days: '2 a 3 días hábiles' },
  { id: 'z3', department: 'Bogotá D. C.', price: 12000, days: '2 a 3 días hábiles' },
  { id: 'z4', department: 'Valle del Cauca', price: 14000, days: '2 a 4 días hábiles' },
  { id: 'z5', department: 'Atlántico', price: 15000, days: '3 a 4 días hábiles' },
  { id: 'z6', department: 'Cundinamarca', price: 14000, days: '2 a 4 días hábiles' },
  { id: 'z7', department: 'Santander', price: 15000, days: '3 a 4 días hábiles' },
]

export const seedCoupons: Coupon[] = [
  {
    id: 'cp1',
    code: 'BIENVENIDA',
    type: 'PERCENT',
    value: 10,
    startsAt: iso(-30 * day),
    endsAt: iso(60 * day),
    maxUses: 100,
    uses: 4,
    minAmount: 80000,
    active: true,
  },
]

const legal = (slug: string, title: string) => ({
  slug,
  title,
  body: `Este texto lo redacta el cliente con su asesor legal (plan §7). Mientras tanto, esta página reserva el lugar de “${title}”.`,
  updatedAt: iso(0),
})

export const seedContent: SiteContent = {
  banners: [
    {
      id: 'b1',
      title: 'Bienestar a domicilio. Pides por WhatsApp.',
      text: 'Arma tu carrito, envíalo por WhatsApp y te confirmamos pago y envío a cualquier ciudad de Colombia.',
      ctaLabel: 'Ver la tienda',
      ctaHref: '/tienda',
    },
  ],
  promo: {
    title: 'Promoción de ejemplo',
    text: 'Texto y fechas pendientes del cliente. Se oculta sola al vencer.',
    href: '/tienda?orden=mas-vendidos',
    startsAt: iso(-2 * day),
    endsAt: iso(10 * day),
    active: true,
  },
  faqs: [
    {
      id: 'f1',
      q: '¿Cómo pago mi pedido?',
      a: 'Después de enviar el pedido por WhatsApp te escribimos para acordar la forma de pago. Las opciones las define la tienda.',
    },
    {
      id: 'f2',
      q: '¿Necesito crear una cuenta?',
      a: 'No. Con cuenta guardas tus direcciones y ves el historial de tus pedidos.',
    },
    {
      id: 'f3',
      q: '¿Cuánto tarda el envío?',
      a: 'Depende de la ciudad. Antes de enviar el pedido ves el costo y el tiempo estimado.',
    },
    {
      id: 'f4',
      q: '¿Cómo sigo mi pedido?',
      a: 'En “Seguir pedido”, con el código HD y el celular que usaste al pedir.',
    },
  ],
  sections: { bestSellers: true, newArrivals: true, reviews: true, goals: true },
  legal: [
    legal('terminos', 'Términos y condiciones'),
    legal('privacidad', 'Política de tratamiento de datos'),
    legal('envios', 'Política de envíos'),
    legal('cambios-y-devoluciones', 'Cambios y devoluciones'),
  ],
}

export type MockUser = User & { password: string; active: boolean; createdAt: string }

export const seedUsers: MockUser[] = [
  {
    id: 'u1',
    name: 'Admin de prueba',
    email: 'admin@healthydose.test',
    role: 'ADMIN',
    password: 'demo1234',
    active: true,
    createdAt: iso(-90 * day),
  },
  {
    id: 'u2',
    name: 'Vendedor de prueba',
    email: 'vendedor@healthydose.test',
    role: 'VENDEDOR',
    password: 'demo1234',
    active: true,
    createdAt: iso(-60 * day),
  },
  {
    id: 'u3',
    name: 'Cliente de prueba',
    email: 'cliente@healthydose.test',
    phone: '3001234567',
    role: 'CLIENTE',
    password: 'demo1234',
    active: true,
    createdAt: iso(-45 * day),
  },
]

/** Pedidos de ejemplo para que el panel tenga datos. Clientes ficticios. */
export function seedOrders(products: Product[]): Order[] {
  const names = ['Cliente Ejemplo Uno', 'Cliente Ejemplo Dos', 'Cliente Ejemplo Tres', 'Cliente de prueba']
  const cities: [string, string][] = [
    ['Antioquia', 'Medellín'],
    ['Bogotá D. C.', 'Bogotá'],
    ['Valle del Cauca', 'Cali'],
    ['Antioquia', 'Envigado'],
  ]
  const statuses: OrderStatus[] = [
    'ENTREGADO',
    'ENTREGADO',
    'DESPACHADO',
    'EN_PREPARACION',
    'PAGADO',
    'CONFIRMADO',
    'CONFIRMADO',
    'CANCELADO',
  ]
  const orders: Order[] = []
  for (let n = 1; n <= 24; n++) {
    // Los pendientes son recientes para que no venzan al abrir la demo.
    const created =
      n > 21 ? Date.now() - (25 - n) * 3 * 3_600_000 : Date.now() - (24 - n) * 1.2 * day - 3_600_000
    const status = n > 21 ? 'ENVIADO_WHATSAPP' : statuses[n % statuses.length]
    const picks = [products[n % products.length], products[(n * 7) % products.length]]
    const lines: OrderLine[] = picks.map((p, k) => {
      const v = p.variants[0]
      return {
        productId: p.id,
        variantId: v.id,
        slug: p.slug,
        name: p.name,
        variantLabel: [v.flavor, v.size].filter(Boolean).join(' · '),
        quantity: 1 + ((n + k) % 2),
        unitPrice: v.price,
      }
    })
    const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0)
    const shipping = subtotal >= seedSettings.freeShippingFrom ? 0 : 12000
    const [department, city] = cities[n % cities.length]
    const isClient = n % 4 === 1
    orders.push({
      code: `HD-${String(n).padStart(5, '0')}`,
      status,
      source: n % 5 === 0 ? 'MANUAL' : 'WEB',
      userId: isClient ? 'u3' : undefined,
      lines,
      subtotal,
      shipping,
      discount: 0,
      total: subtotal + shipping,
      address: {
        fullName: names[n % names.length],
        phone: isClient ? '3001234567' : `30000000${String(n).padStart(2, '0')}`,
        department,
        city,
        address: `Calle ${n} # ${n + 10}-${n + 20}`,
      },
      paymentMethod: ['PAGADO', 'EN_PREPARACION', 'DESPACHADO', 'ENTREGADO'].includes(status)
        ? 'Transferencia'
        : undefined,
      carrier: ['DESPACHADO', 'ENTREGADO'].includes(status) ? 'Transportadora de ejemplo' : undefined,
      trackingNumber: ['DESPACHADO', 'ENTREGADO'].includes(status) ? `GUIA${1000 + n}` : undefined,
      history: [
        { status: 'ENVIADO_WHATSAPP', at: new Date(created).toISOString(), by: 'Cliente' },
        ...(status !== 'ENVIADO_WHATSAPP'
          ? [{ status, at: new Date(created + 6 * 3_600_000).toISOString(), by: 'Admin de prueba' }]
          : []),
      ],
      createdAt: new Date(created).toISOString(),
      expiresAt: new Date(created + seedSettings.reserveHours * 3_600_000).toISOString(),
    })
  }
  return orders
}
