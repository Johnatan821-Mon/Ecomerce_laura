import type {
  Category,
  Coupon,
  Goal,
  Order,
  OrderStatus,
  Product,
  Review,
  SavedAddress,
  Settings,
  ShippingZone,
  SiteContent,
  StockMovement,
} from '@/types'
import { isExpired, releasesStock } from '@/utils/orders'
import {
  CATALOG_PRICE_PENDING,
  INITIAL_STOCK,
  initialLot,
  catalogProducts,
  categories,
  goals,
  seedContent,
  seedCoupons,
  seedOrders,
  seedProducts,
  seedSettings,
  seedUsers,
  seedZones,
  type MockUser,
} from './data'

/** Base en memoria del backend simulado. Se guarda en localStorage para sobrevivir recargas. */
export interface Db {
  products: Product[]
  categories: Category[]
  goals: Goal[]
  users: MockUser[]
  orders: Order[]
  addresses: Record<string, SavedAddress[]>
  carts: Record<string, { variantId: string; quantity: number }[]>
  zones: ShippingZone[]
  coupons: Coupon[]
  settings: Settings
  content: SiteContent
  reviews: Review[]
  movements: StockMovement[]
  seq: { order: number; id: number }
  sessionUserId: string | null
  /** Enlaces de recuperación de contraseña. Opcional: las bases guardadas antes no lo tienen. */
  resetTokens?: { token: string; userId: string; expiresAt: string; used: boolean }[]
  /** Ya se cargó el stock inicial (1 por presentación). Las bases anteriores no lo tienen. */
  initialStock?: boolean
}

const KEY = 'hd-mock-db-v1'

/** En las pruebas automáticas se suman los productos ficticios, que tienen stock y precios fijos. */
const demoProducts = () => (import.meta.env.MODE === 'test' ? seedProducts() : [])

function fresh(): Db {
  const products = [...demoProducts(), ...catalogProducts()]
  const orders = seedOrders(products)
  return {
    products,
    categories: structuredClone(categories),
    goals: structuredClone(goals),
    users: structuredClone(seedUsers),
    orders,
    addresses: {},
    carts: {},
    zones: structuredClone(seedZones),
    coupons: structuredClone(seedCoupons),
    settings: structuredClone(seedSettings),
    content: structuredClone(seedContent),
    reviews: [],
    movements: [],
    seq: { order: orders.length, id: 1000 },
    sessionUserId: null,
    initialStock: true,
  }
}

/**
 * Agrega a una base guardada los productos del catálogo que aún no tiene (por slug). A los que ya tiene solo
 * les pone el precio sugerido si siguen con el provisional de $1; lo demás que se haya editado no se toca.
 * Quita los productos ficticios de las versiones anteriores (Marca A, Marca B…).
 */
function withCatalog(saved: Db): Db {
  if (import.meta.env.MODE !== 'test') {
    const demo = new Set(seedProducts().map((p) => p.slug))
    saved.products = saved.products.filter((p) => !demo.has(p.slug))
  }
  const catalog = catalogProducts()
  const price = new Map(catalog.flatMap((p) => p.variants.map((v) => [v.sku, v.price] as const)))
  for (const v of saved.products.flatMap((p) => p.variants))
    if (v.price === CATALOG_PRICE_PENDING && price.has(v.sku)) v.price = price.get(v.sku)!
  const slugs = new Set(saved.products.map((p) => p.slug))
  saved.products.push(...catalog.filter((p) => !slugs.has(p.slug)))
  // Una sola vez: las presentaciones sin stock ni lotes reciben el stock inicial.
  if (!saved.initialStock) {
    for (const v of saved.products.flatMap((p) => p.variants))
      if (v.stock === 0 && !v.lots?.length) {
        v.stock = INITIAL_STOCK
        v.lots = [initialLot(v.id)]
      }
    saved.initialStock = true
  }
  return saved
}

function load(): Db {
  try {
    const raw = globalThis.localStorage?.getItem(KEY)
    if (raw) return withCatalog(JSON.parse(raw) as Db)
  } catch {
    /* almacenamiento no disponible o dañado: se empieza de cero */
  }
  return fresh()
}

export let db: Db = load()

export function save() {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(db))
  } catch {
    /* cuota llena (fotos grandes): la sesión sigue en memoria */
  }
}

export function resetDb() {
  db = fresh()
  save()
}

export const nextId = (prefix: string) => `${prefix}${++db.seq.id}`

export const findVariant = (variantId: string) => {
  for (const p of db.products) {
    const v = p.variants.find((x) => x.id === variantId)
    if (v) return { product: p, variant: v }
  }
  return undefined
}

export function logMovement(variantId: string, delta: number, reason: string, by: string, lotCode?: string) {
  const f = findVariant(variantId)
  if (!f) return
  db.movements.unshift({
    id: nextId('m'),
    variantId,
    productName: f.product.name,
    variantLabel: [f.variant.flavor, f.variant.size].filter(Boolean).join(' · '),
    delta,
    reason,
    lotCode,
    at: new Date().toISOString(),
    by,
  })
}

/** Descuenta (o devuelve) stock y registra el movimiento. Consume lotes del más próximo a vencer. */
export function moveStock(variantId: string, delta: number, reason: string, by: string) {
  const f = findVariant(variantId)
  if (!f) return
  f.variant.stock = Math.max(0, f.variant.stock + delta)
  if (delta < 0) {
    let left = -delta
    for (const lot of [...f.variant.lots].sort((a, b) => a.expiresAt.localeCompare(b.expiresAt))) {
      const take = Math.min(lot.quantity, left)
      lot.quantity -= take
      left -= take
      if (!left) break
    }
  } else if (delta > 0 && f.variant.lots.length) {
    f.variant.lots[0].quantity += delta
  }
  logMovement(variantId, delta, reason, by)
}

export function setStatus(order: Order, status: OrderStatus, by: string, note?: string) {
  if (releasesStock(status) && !releasesStock(order.status)) {
    order.lines.forEach((l) =>
      moveStock(l.variantId, l.quantity, `Pedido ${order.code} ${status.toLowerCase()}`, by),
    )
  }
  order.status = status
  order.history.push({ status, at: new Date().toISOString(), by, note })
}

/** Pedidos sin confirmar después del plazo de reserva pasan a VENCIDO y liberan stock. */
export function expireOrders() {
  let changed = false
  for (const o of db.orders) {
    if (isExpired(o)) {
      setStatus(o, 'VENCIDO', 'Sistema')
      changed = true
    }
  }
  if (changed) save()
}

export const publicOrder = (o: Order) => {
  const { internalNote: _internalNote, ...rest } = o
  return rest
}

export const currentUser = () => db.users.find((u) => u.id === db.sessionUserId && u.active)
