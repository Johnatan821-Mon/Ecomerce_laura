import { ShoppingBag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { QuantityStepper } from '@/components/ui/commerce'
import { EmptyState } from '@/components/ui/feedback'
import { ConfirmDialog, Drawer } from '@/components/ui/overlay'
import { cartSubtotal, useCart } from '@/store/cart'
import { useUi } from '@/store/ui'
import { formatCOP } from '@/utils/format'

/** Carrito lateral. En la fase 3 se suman envío por ciudad, cupón y barra de envío gratis. */
export function CartDrawer() {
  const open = useUi((s) => s.cartOpen)
  const setOpen = useUi((s) => s.setCartOpen)
  const { lines, setQuantity, remove, clear } = useCart()
  const [confirmClear, setConfirmClear] = useState(false)
  const subtotal = cartSubtotal(lines)

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        title="Tu carrito"
        footer={
          lines.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="font-semibold">Subtotal</span>
                <span className="condensed num text-2xl font-extrabold">{formatCOP(subtotal)}</span>
              </div>
              <p className="text-sm text-bosque/70">
                El envío se calcula con tu ciudad en el siguiente paso.
              </p>
              <Button asChild className="w-full" onClick={() => setOpen(false)}>
                <Link to="/pedido">Continuar con el pedido</Link>
              </Button>
            </div>
          )
        }
      >
        {lines.length === 0 ? (
          <EmptyState icon={<ShoppingBag className="h-6 w-6" />} title="Tu carrito está vacío">
            Agrega productos desde la tienda y aquí verás el total antes de pedir.
          </EmptyState>
        ) : (
          <>
            <ul className="divide-y divide-line">
              {lines.map((l) => (
                <li key={l.variantId} className="flex gap-3 py-4">
                  <div className="h-20 w-20 shrink-0 rounded-card bg-menta" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold leading-tight">{l.name}</p>
                    <p className="text-sm text-bosque/70">{l.variantLabel}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <QuantityStepper
                        size="sm"
                        value={l.quantity}
                        max={l.maxQuantity}
                        onChange={(n) => setQuantity(l.variantId, n)}
                        label={`Cantidad de ${l.name}`}
                      />
                      <span className="num font-bold">{formatCOP(l.unitPrice * l.quantity)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(l.variantId)}
                    className="self-start rounded-full p-2 text-bosque/60 hover:bg-alerta-soft hover:text-alerta"
                    aria-label={`Quitar ${l.name} del carrito`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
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
