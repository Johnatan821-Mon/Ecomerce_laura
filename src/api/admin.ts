import type {
  Category,
  Coupon,
  Customer,
  Dashboard,
  Goal,
  InventoryRow,
  Order,
  OrderStatus,
  Product,
  Settings,
  ShippingAddress,
  ShippingZone,
  SiteContent,
  StockMovement,
  User,
  Variant,
} from '@/types'
import { api } from './client'

const data = <T>(p: Promise<{ data: T }>) => p.then((r) => r.data)

export type OrderPatch = Partial<
  Pick<Order, 'status' | 'paymentMethod' | 'carrier' | 'trackingNumber' | 'internalNote'>
> & {
  note?: string
}

export interface ManualOrder {
  lines: { variantId: string; quantity: number }[]
  address: ShippingAddress
  shipping: number
  discount: number
  paymentMethod?: string
  status: Extract<OrderStatus, 'ENVIADO_WHATSAPP' | 'CONFIRMADO'>
  internalNote?: string
}

export const adminApi = {
  dashboard: () => data(api.get<Dashboard>('/admin/dashboard')),
  orders: (p: { estado?: string; q?: string; desde?: string; hasta?: string } = {}) =>
    data(api.get<Order[]>('/admin/orders', { params: p })),
  order: (code: string) => data(api.get<Order>(`/admin/orders/${code}`)),
  updateOrder: (code: string, patch: OrderPatch) => data(api.patch<Order>(`/admin/orders/${code}`, patch)),
  createOrder: (b: ManualOrder) => data(api.post<Order>('/admin/orders', b)),

  products: () => data(api.get<Product[]>('/admin/products')),
  saveProduct: (p: Product) =>
    data(p.id ? api.put<Product>(`/admin/products/${p.id}`, p) : api.post<Product>('/admin/products', p)),

  inventory: () => data(api.get<InventoryRow[]>('/admin/inventory')),
  movements: () => data(api.get<StockMovement[]>('/admin/inventory/movements')),
  adjust: (b: {
    variantId: string
    delta: number
    reason: string
    lot?: { code: string; expiresAt: string }
  }) => data(api.post<Variant>('/admin/inventory/adjust', b)),

  saveCategories: (l: Category[]) => data(api.put<Category[]>('/admin/categories', l)),
  saveGoals: (l: Goal[]) => data(api.put<Goal[]>('/admin/goals', l)),

  customers: () => data(api.get<Customer[]>('/admin/customers')),
  setCustomerActive: (id: string, active: boolean) => api.patch(`/admin/customers/${id}`, { active }),

  content: () => data(api.get<SiteContent>('/admin/content')),
  saveContent: (c: SiteContent) => data(api.put<SiteContent>('/admin/content', c)),
  saveZones: (l: ShippingZone[]) => data(api.put<ShippingZone[]>('/admin/shipping-zones', l)),
  coupons: () => data(api.get<Coupon[]>('/admin/coupons')),
  saveCoupons: (l: Coupon[]) => data(api.put<Coupon[]>('/admin/coupons', l)),
  saveSettings: (s: Settings) => data(api.put<Settings>('/admin/settings', s)),

  users: () => data(api.get<(User & { active: boolean; createdAt: string })[]>('/admin/users')),
  createUser: (b: { name: string; email: string; role: 'ADMIN' | 'VENDEDOR'; password: string }) =>
    data(api.post<User>('/admin/users', b)),
  updateUser: (id: string, b: { role?: 'ADMIN' | 'VENDEDOR'; active?: boolean }) =>
    api.patch(`/admin/users/${id}`, b),
}
