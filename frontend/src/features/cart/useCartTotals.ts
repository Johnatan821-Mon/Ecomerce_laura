import { useQuery } from '@tanstack/react-query'
import { storeApi } from '@/api/catalog'
import { errorMessage } from '@/api/client'
import { useSettings, useZones } from '@/hooks/queries'
import { cartSavings, cartSubtotal, useCart } from '@/store/cart'
import { computeTotals, shippingZoneFor } from '@/utils/pricing'

/**
 * Totales del carrito con el mismo cálculo que usa el backend: envío por ciudad, envío gratis
 * y cupón (validado por la API cada vez que cambia el subtotal).
 */
export function useCartTotals(dest?: { department?: string; city?: string }) {
  const lines = useCart((s) => s.lines)
  const shipTo = useCart((s) => s.shipTo)
  const couponCode = useCart((s) => s.couponCode)
  const { settings } = useSettings()
  const zones = useZones()
  const subtotal = cartSubtotal(lines)
  const department = dest?.department ?? shipTo?.department
  const city = dest?.city ?? shipTo?.city

  const coupon = useQuery({
    queryKey: ['coupon', couponCode, subtotal],
    queryFn: () => storeApi.validateCoupon(couponCode!, subtotal),
    enabled: !!couponCode && subtotal > 0,
    retry: false,
    staleTime: 60_000,
  })
  const discount = coupon.data?.discount ?? 0
  const zone = shippingZoneFor(zones.data ?? [], department, city)
  const totals = computeTotals({ subtotal, zone, discount, freeShippingFrom: settings.freeShippingFrom })

  return {
    lines,
    ...totals,
    savings: cartSavings(lines),
    zone,
    hasDestination: !!department,
    freeShippingFrom: settings.freeShippingFrom,
    coupon: {
      code: couponCode,
      loading: coupon.isFetching,
      error: coupon.isError ? errorMessage(coupon.error) : null,
    },
  }
}
