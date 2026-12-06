import { ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/feedback'
import { ConfirmDialog, Drawer } from '@/components/ui/overlay'
import { useCart } from '@/store/cart'
import { useUi } from '@/store/ui'
import { formatCOP } from '@/utils/format'
import { CartLines, FreeShippingBar } from './CartParts'
import { useCartTotals } from './useCartTotals'

/** Carrito lateral, disponible desde cualquier página. */
export function CartDrawer() {
  const open = useUi((s) => s.cartOpen)
  const setOpen = useUi((s) => s.setCartOpen)
  const clear = useCart((s) => s.clear)
  const t = useCartTotals()
  const [confirmClear, setConfirmClear] = useState(false)
  const close = () => setOpen(false)

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        title="Tu carrito"
        footer={
          t.lines.length > 0 && (
            <div className="space-y-3">
              <FreeShippingBar t={t} />
              <div className="flex items-baseline justify-between">
                <span className="font-semibold">Subtotal</span>
                <span className="condensed num text-2xl font-extrabold">{formatCOP(t.subtotal)}</span>
              </div>
              <p className="text-sm text-bosque/70">Envío y cupón se calculan en el siguiente paso.</p>
              <div className="grid grid-cols-2 gap-2">
                <Button asChild variant="outline" onClick={close}>
                  <Link to="/carrito">Ver carrito</Link>
                </Button>
                <Button asChild onClick={close}>
                  <Link to="/pedido">Hacer pedido</Link>
                </Button>
              </div>
            </div>
          )
        }
      >
        {t.lines.length === 0 ? (
          <EmptyState
            icon={<ShoppingBag className="h-6 w-6" />}
            title="Tu carrito está vacío"
            action={
              <Button asChild onClick={close}>
                <Link to="/tienda">Ir a la tienda</Link>
              </Button>
            }
          >
            Agrega productos y aquí verás el total antes de pedir.
          </EmptyState>
        ) : (
          <>
            <CartLines lines={t.lines} compact onNavigate={close} />
            <Button variant="ghost" size="sm" className="mt-2" onClick={() => setConfirmClear(true)}>
              Vaciar carrito
            </Button>
          </>
        )}
      </Drawer>
      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="¿Vaciar el carrito?"
        description="Se quitarán todos los productos. Esta acción no se puede deshacer."
        confirmLabel="Vaciar carrito"
        onConfirm={clear}
      />
    </>
  )
}
