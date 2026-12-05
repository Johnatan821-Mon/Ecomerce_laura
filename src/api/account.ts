import type { Order, Product, PublicOrder, SavedAddress, User } from '@/types'
import { api } from './client'

export const accountApi = {
  orders: () => api.get<PublicOrder[]>('/me/orders').then((r) => r.data),
  order: (code: string) => api.get<PublicOrder>(`/me/orders/${code}`).then((r) => r.data),
  addresses: () => api.get<SavedAddress[]>('/me/addresses').then((r) => r.data),
  saveAddress: (a: Omit<SavedAddress, 'id'> & { id?: string }) =>
    (a.id
      ? api.put<SavedAddress>(`/me/addresses/${a.id}`, a)
      : api.post<SavedAddress>('/me/addresses', a)
    ).then((r) => r.data),
  deleteAddress: (id: string) => api.delete(`/me/addresses/${id}`),
  updateProfile: (b: { name: string; phone?: string }) => api.put<User>('/me', b).then((r) => r.data),
  changePassword: (b: { current: string; next: string }) => api.put('/me/password', b),
  review: (b: { orderCode: string; productId: string; rating: number; text: string }) =>
    api.post('/me/reviews', b),
  reviewed: () => api.get<{ orderCode: string; productId: string }[]>('/me/reviews').then((r) => r.data),
  /** Productos actuales de un pedido anterior, para "repetir pedido" con precios vigentes. */
  repeat: (order: Pick<Order, 'lines'>) =>
    api.post<Product[]>('/products/lookup', { ids: order.lines.map((l) => l.productId) }).then((r) => r.data),
}
