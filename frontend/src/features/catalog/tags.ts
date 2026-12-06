import type { ProductTag } from '@/types'

export const TAG: Record<ProductTag, { label: string; tone: 'capsula' | 'cobalto' | 'alerta' }> = {
  MAS_VENDIDO: { label: 'Más vendido', tone: 'capsula' },
  NUEVO: { label: 'Nuevo', tone: 'cobalto' },
  OFERTA: { label: 'Oferta', tone: 'alerta' },
}
