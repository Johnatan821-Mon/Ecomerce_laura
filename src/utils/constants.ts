import type { OrderStatus } from '@/types'

export const API_URL = import.meta.env.VITE_API_URL ?? '/api'
export const USE_MOCKS = (import.meta.env.VITE_USE_MOCKS ?? 'true') === 'true'

/**
 * Datos de negocio provisionales. Los define el cliente (plan §8) y luego se administran
 * desde Configuración en el panel; aquí solo hay valores de ejemplo.
 */
export const WHATSAPP = import.meta.env.VITE_WHATSAPP ?? '573000000000'
export const STORE_NAME = 'Healthy Dose'
export const SUPPORT_HOURS = 'Horario por definir'
/** Monto para envío gratis: pendiente del cliente. 0 = sin envío gratis. */
export const FREE_SHIPPING_FROM = 0
export const PAGE_SIZE = 24

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  ENVIADO_WHATSAPP: 'Enviado por WhatsApp',
  CONFIRMADO: 'Confirmado',
  PAGADO: 'Pagado',
  EN_PREPARACION: 'En preparación',
  DESPACHADO: 'Despachado',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
  VENCIDO: 'Vencido',
}
