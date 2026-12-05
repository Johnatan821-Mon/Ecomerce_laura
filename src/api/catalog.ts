import type {
  CatalogPage,
  Category,
  Goal,
  LegalPage,
  Order,
  OrderDraft,
  Product,
  ProductDetail,
  PublicOrder,
  Review,
  Settings,
  ShippingZone,
  SiteContent,
} from '@/types'
import { toSearchParams, type CatalogParams } from '@/utils/catalog'
import { api } from './client'

export const catalogApi = {
  categories: () => api.get<Category[]>('/categories').then((r) => r.data),
  goals: () => api.get<Goal[]>('/goals').then((r) => r.data),
  products: (p: Partial<CatalogParams> & { limite?: number } = {}) => {
    const sp = toSearchParams(p)
    if (p.cat) sp.set('cat', p.cat)
    if (p.limite) sp.set('limite', String(p.limite))
    return api.get<CatalogPage>(`/products?${sp}`).then((r) => r.data)
  },
  product: (slug: string) => api.get<ProductDetail>(`/products/${slug}`).then((r) => r.data),
  lookup: (ids: string[]) => api.post<Product[]>('/products/lookup', { ids }).then((r) => r.data),
}

export const storeApi = {
  settings: () => api.get<Settings>('/settings').then((r) => r.data),
  content: () => api.get<SiteContent>('/content').then((r) => r.data),
  legal: (slug: string) => api.get<LegalPage>(`/content/legal/${slug}`).then((r) => r.data),
  reviews: (productId?: string, limit = 6) =>
    api.get<Review[]>('/reviews', { params: { limit, producto: productId } }).then((r) => r.data),
  zones: () => api.get<ShippingZone[]>('/shipping-zones').then((r) => r.data),
  validateCoupon: (code: string, subtotal: number) =>
    api.post<{ code: string; discount: number }>('/coupons/validate', { code, subtotal }).then((r) => r.data),
  createOrder: (draft: OrderDraft) => api.post<Order>('/orders', draft).then((r) => r.data),
  track: (code: string, phone: string) =>
    api.post<PublicOrder>('/orders/track', { code, phone }).then((r) => r.data),
}
