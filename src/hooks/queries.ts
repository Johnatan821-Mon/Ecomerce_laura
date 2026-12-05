import { useQuery } from '@tanstack/react-query'
import { catalogApi, storeApi } from '@/api/catalog'
import type { Settings } from '@/types'
import { FREE_SHIPPING_FROM, STORE_NAME, SUPPORT_HOURS, WHATSAPP } from '@/utils/constants'

const long = 5 * 60_000

export const useCategories = () =>
  useQuery({ queryKey: ['categories'], queryFn: catalogApi.categories, staleTime: long })
export const useGoals = () => useQuery({ queryKey: ['goals'], queryFn: catalogApi.goals, staleTime: long })
export const useContent = () =>
  useQuery({ queryKey: ['content'], queryFn: storeApi.content, staleTime: long })
export const useZones = () => useQuery({ queryKey: ['zones'], queryFn: storeApi.zones, staleTime: long })

const fallback: Settings = {
  whatsapp: WHATSAPP,
  hours: SUPPORT_HOURS,
  email: '',
  phone: '',
  city: '',
  freeShippingFrom: FREE_SHIPPING_FROM,
  reserveHours: 48,
}

/** Configuración de la tienda (WhatsApp, horario, envío gratis). Usa valores locales mientras carga. */
export function useSettings() {
  const q = useQuery({ queryKey: ['settings'], queryFn: storeApi.settings, staleTime: long })
  return { ...q, settings: q.data ?? fallback, storeName: STORE_NAME }
}
