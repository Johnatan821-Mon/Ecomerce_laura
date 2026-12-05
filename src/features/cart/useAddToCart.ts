import { toast } from '@/components/ui/feedback'
import { useCart } from '@/store/cart'
import { useUi } from '@/store/ui'
import type { Product, Variant } from '@/types'
import { variantLabel } from '@/utils/catalog'

export const toCartLine = (product: Product, variant: Variant) => ({
  productId: product.id,
  variantId: variant.id,
  slug: product.slug,
  name: product.name,
  variantLabel: variantLabel(variant),
  image: product.images[0],
  unitPrice: variant.price,
  previousPrice: variant.previousPrice,
  maxQuantity: variant.stock,
})

/** Agrega al carrito, avisa y abre el carrito lateral en escritorio. */
export function useAddToCart() {
  const add = useCart((s) => s.add)
  const setCartOpen = useUi((s) => s.setCartOpen)
  return (product: Product, variant: Variant, quantity: number, { open = true } = {}) => {
    const inCart = useCart.getState().lines.find((l) => l.variantId === variant.id)?.quantity ?? 0
    if (inCart + quantity > variant.stock) {
      toast.info('Llegaste al stock disponible', `Hay ${variant.stock} unidades de ${product.name}.`)
    }
    add(toCartLine(product, variant), quantity)
    toast.success('Agregado al carrito', `${product.name} · ${variantLabel(variant)}`)
    if (open && window.matchMedia?.('(min-width: 768px)').matches) setCartOpen(true)
  }
}
