// Contrato de la API: copia de frontend/src/types/index.ts. Las respuestas tienen exactamente esta forma;
// si cambia aquí, cambia allá.
/** Modelo de la vista frontend (plan §3). Los montos van en pesos colombianos enteros. */

export type ProductTag = 'NUEVO' | 'MAS_VENDIDO' | 'OFERTA'

export interface Category {
  id: string
  name: string
  slug: string
  image?: string
  order: number
  /** Los productos de esta categoría no se activan sin registro INVIMA. */
  requiresInvima: boolean
}

export interface Goal {
  id: string
  name: string
  slug: string
  order: number
}

export interface Lot {
  id: string
  code: string
  expiresAt: string
  quantity: number
}

export interface Variant {
  id: string
  sku: string
  /** Sabor, si aplica. */
  flavor?: string
  /** Presentación: "500 g", "60 cápsulas"… */
  size: string
  price: number
  /** Solo si el producto se vendió de verdad a ese precio (lo registra el admin). */
  previousPrice?: number
  stock: number
  weightGrams: number
  lots: Lot[]
}

export interface NutritionRow {
  label: string
  amount: string
  /** % del valor diario, si aplica. */
  dailyValue?: string
  indent?: boolean
}

export interface Product {
  id: string
  slug: string
  name: string
  brand: string
  categorySlug: string
  goalSlugs: string[]
  description: string
  benefits: string[]
  usage: string
  ingredients: string
  warnings: string
  /** Registro sanitario INVIMA. Obligatorio para activar un suplemento. */
  invima?: string
  /** Leyenda obligatoria cuando aplique (texto exacto lo define el cliente). */
  legend?: string
  servingSize?: string
  nutrition?: NutritionRow[]
  images: string[]
  tags: ProductTag[]
  variants: Variant[]
  active: boolean
  featured: boolean
  soldCount: number
  createdAt: string
  seoTitle?: string
  seoDescription?: string
}

export interface ProductDetail extends Product {
  related: Product[]
}

export interface CatalogFacets {
  brands: string[]
  minPrice: number
  maxPrice: number
}

export interface CatalogPage extends Page<Product> {
  facets: CatalogFacets
}

export interface CartLine {
  productId: string
  variantId: string
  slug: string
  name: string
  variantLabel: string
  image?: string
  unitPrice: number
  previousPrice?: number
  quantity: number
  maxQuantity: number
}

export type OrderStatus =
  | 'ENVIADO_WHATSAPP'
  | 'CONFIRMADO'
  | 'PAGADO'
  | 'EN_PREPARACION'
  | 'DESPACHADO'
  | 'ENTREGADO'
  | 'CANCELADO'
  | 'VENCIDO'

export interface ShippingAddress {
  fullName: string
  phone: string
  email?: string
  document?: string
  department: string
  city: string
  address: string
  neighborhood?: string
  notes?: string
}

export interface SavedAddress extends ShippingAddress {
  id: string
  label: string
}

export interface OrderLine {
  productId: string
  variantId: string
  slug: string
  name: string
  variantLabel: string
  quantity: number
  unitPrice: number
}

export interface OrderEvent {
  status: OrderStatus
  at: string
  by: string
  note?: string
}

export interface Order {
  code: string
  status: OrderStatus
  source: 'WEB' | 'MANUAL'
  userId?: string
  lines: OrderLine[]
  subtotal: number
  shipping: number
  discount: number
  total: number
  couponCode?: string
  address: ShippingAddress
  paymentMethod?: string
  carrier?: string
  trackingNumber?: string
  internalNote?: string
  history: OrderEvent[]
  createdAt: string
  /** Si sigue en ENVIADO_WHATSAPP después de esta fecha, queda VENCIDO. */
  expiresAt: string
}

/** Vista del pedido para el cliente: sin nota interna. */
export type PublicOrder = Omit<Order, 'internalNote'>

export interface OrderDraftLine {
  variantId: string
  quantity: number
  unitPrice: number
}

export interface OrderDraft {
  lines: OrderDraftLine[]
  address: ShippingAddress
  couponCode?: string
  acceptTerms: boolean
  acceptData: boolean
}

/** Respuesta 409 cuando cambió el precio o no alcanza el stock. */
export interface OrderConflict {
  code: 'PRICE_CHANGED' | 'OUT_OF_STOCK'
  message: string
  lines: { variantId: string; price: number; stock: number }[]
}

export interface ShippingZone {
  id: string
  department: string
  /** Vacío = tarifa para todo el departamento. */
  city?: string
  price: number
  days: string
}

export interface Coupon {
  id: string
  code: string
  type: 'PERCENT' | 'FIXED'
  value: number
  startsAt: string
  endsAt: string
  maxUses: number
  uses: number
  minAmount: number
  active: boolean
}

export interface Settings {
  whatsapp: string
  hours: string
  email: string
  phone: string
  city: string
  instagram?: string
  facebook?: string
  tiktok?: string
  freeShippingFrom: number
  /** Horas que se reserva el stock de un pedido sin confirmar. */
  reserveHours: number
}

export interface Banner {
  id: string
  title: string
  text: string
  ctaLabel: string
  ctaHref: string
  image?: string
}

export interface Promo {
  title: string
  text: string
  href: string
  startsAt: string
  endsAt: string
  active: boolean
}

export interface Faq {
  id: string
  q: string
  a: string
}

export interface LegalPage {
  slug: string
  title: string
  body: string
  updatedAt: string
}

export interface SiteContent {
  banners: Banner[]
  promo: Promo | null
  faqs: Faq[]
  sections: { bestSellers: boolean; newArrivals: boolean; reviews: boolean; goals: boolean }
  legal: LegalPage[]
}

export interface Review {
  id: string
  productId: string
  productName: string
  orderCode: string
  name: string
  city: string
  rating: number
  text: string
  createdAt: string
}

export type Role = 'CLIENTE' | 'ADMIN' | 'VENDEDOR'

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: Role
}

export interface AuthSession {
  accessToken: string
  user: User
}

export interface Customer extends User {
  /** Cliente sin cuenta, agrupado por celular de sus pedidos. */
  guest: boolean
  active: boolean
  createdAt: string
  ordersCount: number
  totalSpent: number
}

export interface StockMovement {
  id: string
  variantId: string
  productName: string
  variantLabel: string
  delta: number
  reason: string
  lotCode?: string
  at: string
  by: string
}

export interface InventoryRow {
  productId: string
  productName: string
  variant: Variant
  categorySlug: string
}

export interface Dashboard {
  todayByStatus: Partial<Record<OrderStatus, number>>
  weekSales: number
  monthSales: number
  salesByDay: { day: string; total: number }[]
  topProducts: { name: string; quantity: number }[]
  lowStock: { productName: string; variantLabel: string; stock: number }[]
  expiringLots: { productName: string; variantLabel: string; code: string; expiresAt: string }[]
}

export interface Page<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
