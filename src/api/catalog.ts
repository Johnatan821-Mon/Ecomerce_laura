import type { Category, Product } from '@/types'
import { api } from './client'

export const catalogApi = {
  categories: () => api.get<Category[]>('/categories').then((r) => r.data),
  products: () => api.get<Product[]>('/products').then((r) => r.data),
  product: (slug: string) => api.get<Product>(`/products/${slug}`).then((r) => r.data),
}
