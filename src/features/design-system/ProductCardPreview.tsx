import { Heart } from 'lucide-react'
import { useState } from 'react'
import { Capsule } from '@/components/brand'
import { Button } from '@/components/ui/button'
import { PriceTag } from '@/components/ui/commerce'
import { Badge, toast } from '@/components/ui/feedback'
import { useCart } from '@/store/cart'
import { useUi } from '@/store/ui'
import { useWishlist } from '@/store/wishlist'
import type { Product, ProductTag } from '@/types'
import { cn } from '@/utils/cn'

const TAG: Record<ProductTag, { label: string; tone: 'capsula' | 'cobalto' | 'alerta' }> = {
  MAS_VENDIDO: { label: 'Más vendido', tone: 'capsula' },
  NUEVO: { label: 'Nuevo', tone: 'cobalto' },
  OFERTA: { label: 'Oferta', tone: 'alerta' },
}

/** Borrador de la tarjeta de producto. La versión final llega con el catálogo (fase 2). */
export function ProductCardPreview({ product }: { product: Product }) {
  const [variantId, setVariantId] = useState(product.variants[0].id)
  const variant = product.variants.find((v) => v.id === variantId)!
  const add = useCart((s) => s.add)
  const setCartOpen = useUi((s) => s.setCartOpen)
  const { ids, toggle } = useWishlist()
  const fav = ids.includes(product.id)
  const soldOut = variant.stock === 0
  const label = [variant.flavor, variant.size].filter(Boolean).join(' · ')

  return (
    <article className="flex flex-col">
      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-card bg-menta">
        <Capsule className="h-16 w-16 text-bosque/25" />
        <span className="absolute bottom-3 left-3 text-xs text-bosque/60">Foto pendiente</span>
        <div className="absolute left-3 top-3 flex gap-1">
          {soldOut ? (
            <Badge tone="oscuro">Agotado</Badge>
          ) : (
            product.tags.map((t) => (
              <Badge key={t} tone={TAG[t].tone}>
                {TAG[t].label}
              </Badge>
            ))
          )}
        </div>
        <button
          type="button"
          onClick={() => toggle(product.id)}
          aria-pressed={fav}
          aria-label={fav ? `Quitar ${product.name} de favoritos` : `Guardar ${product.name} en favoritos`}
          className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 hover:bg-white"
        >
          <Heart className={cn('h-5 w-5', fav && 'fill-alerta text-alerta')} aria-hidden />
        </button>
      </div>
      <p className="mt-3 text-sm text-bosque/70">{product.brand}</p>
      <h3 className="text-2xl leading-tight">{product.name}</h3>
      {product.variants.length > 1 ? (
        <div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Presentación">
          {product.variants.map((v) => (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={v.id === variantId}
              onClick={() => setVariantId(v.id)}
              className={cn(
                'rounded-full border-2 px-3 py-1 text-sm font-semibold',
                v.id === variantId ? 'border-bosque bg-bosque text-white' : 'border-line hover:border-bosque',
              )}
            >
              {[v.flavor, v.size].filter(Boolean).join(' · ')}
            </button>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm">{label}</p>
      )}
      {variant.stock > 0 && variant.stock <= 5 && (
        <p className="mt-1 text-sm font-semibold text-alerta">Quedan {variant.stock} unidades</p>
      )}
      <div className="mt-auto flex items-end justify-between gap-3 pt-3">
        <PriceTag price={variant.price} previousPrice={variant.previousPrice} />
        <Button
          size="sm"
          disabled={soldOut}
          onClick={() => {
            add({
              productId: product.id,
              variantId: variant.id,
              slug: product.slug,
              name: product.name,
              variantLabel: label,
              unitPrice: variant.price,
              previousPrice: variant.previousPrice,
              maxQuantity: variant.stock,
            })
            toast.success('Agregado al carrito', `${product.name} · ${label}`)
            setCartOpen(true)
          }}
        >
          {soldOut ? 'Agotado' : 'Agregar'}
        </Button>
      </div>
    </article>
  )
}
