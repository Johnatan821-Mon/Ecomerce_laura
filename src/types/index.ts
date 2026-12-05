/** Modelo de la vista frontend (plan §3). Los montos van en pesos colombianos enteros. */

export type ProductTag = 'NUEVO' | 'MAS_VENDIDO' | 'OFERTA'

export interface Category {
  id: string
  name: string
  slug: string
  image?: string
  order: number
}

export interface Goal {
  id: string
  name: string
  slug: string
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
  servingSize?: string
  nutrition?: NutritionRow[]
  images: string[]
  tags: ProductTag[]
  variants: Variant[]
  active: boolean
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

export interface OrderLine {
  name: string
  variantLabel: string
  quantity: number
  unitPrice: number
}

export interface Order {
  code: string
  status: OrderStatus
  lines: OrderLine[]
  subtotal: number
  shipping: number
  discount: number
  total: number
  address: ShippingAddress
  trackingNumber?: string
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

export interface Page<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
