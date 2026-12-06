import { ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Seo } from '@/components/Seo'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/feedback'
import { ConfirmDialog } from '@/components/ui/overlay'
import { useCart } from '@/store/cart'
import { CartLines, CouponForm, FreeShippingBar, OrderSummary, ShippingEstimator } from './CartParts'
import { useCartTotals } from './useCartTotals'

export default function CartPage() {
  const t = useCartTotals()
  const clear = useCart((s) => s.clear)
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <div className="container py-10 pb-28 md:pb-10">
      <Seo title="Carrito" noindex />
      <h1 className="text-5xl leading-none md:text-6xl">Tu carrito</h1>
      {t.lines.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<ShoppingBag className="h-6 w-6" />}
            title="Tu carrito está vacío"
            action={
              <Button asChild>
                <Link to="/tienda">Ir a la tienda</Link>
              </Button>
            }
          >
            Cuando agregues productos verás aquí el subtotal, el envío a tu ciudad y el total.
          </EmptyState>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem]">
          <section aria-label="Productos">
            <CartLines lines={t.lines} />
            <div className="mt-4 flex flex-wrap justify-between gap-3 border-t-2 border-bosque pt-4">
              <Link to="/tienda" className="link">
                Seguir comprando
              </Link>
              <Button variant="ghost" size="sm" onClick={() => setConfirmClear(true)}>
                Vaciar carrito
              </Button>
            </div>
          </section>
          <aside className="space-y-5">
            <FreeShippingBar t={t} />
            <ShippingEstimator />
            <CouponForm />
            <OrderSummary t={t} />
            <Button asChild size="lg" className="hidden w-full md:flex">
              <Link to="/pedido">Continuar con el pedido</Link>
            </Button>
          </aside>
        </div>
      )}
      {t.lines.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-papel/95 p-3 shadow-[0_-8px_24px_rgba(18,61,45,.08)] backdrop-blur md:hidden">
          <Button asChild size="lg" className="w-full">
            <Link to="/pedido">Continuar con el pedido</Link>
          </Button>
        </div>
      )}
      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="¿Vaciar el carrito?"
        description="Se quitarán todos los productos. Esta acción no se puede deshacer."
        confirmLabel="Vaciar carrito"
        onConfirm={clear}
      />
    </div>
  )
}
