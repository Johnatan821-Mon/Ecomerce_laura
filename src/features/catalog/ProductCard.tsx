import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { PriceTag } from '@/components/ui/commerce'
import { Badge } from '@/components/ui/feedback'
import { useAddToCart } from '@/features/cart/useAddToCart'
import { useGoals } from '@/hooks/queries'
import { useWishlist } from '@/store/wishlist'
import type { Product } from '@/types'
import { inStock, variantLabel } from '@/utils/catalog'
import { cn } from '@/utils/cn'
import { doseVars, productDose } from '@/utils/dose'
import { ProductImage } from './ProductImage'
import { TAG } from './tags'

export function ProductBadges({ product, className }: { product: Product; className?: string }) {
  if (!inStock(product))
    return (
      <div className={className}>
        <Badge tone="oscuro">Agotado</Badge>
      </div>
    )
  return (
    <div className={cn('flex flex-wrap gap-1', className)}>
      {product.tags.map((t) => (
        <Badge key={t} tone={TAG[t].tone}>
          {TAG[t].label}
        </Badge>
      ))}
    </div>
  )
}

export function FavoriteButton({ product, className }: { product: Product; className?: string }) {
  const fav = useWishlist((s) => s.ids.includes(product.id))
  const toggle = useWishlist((s) => s.toggle)
  return (
    <button
      type="button"
      onClick={() => toggle(product.id)}
      aria-pressed={fav}
      aria-label={fav ? `Quitar ${product.name} de favoritos` : `Guardar ${product.name} en favoritos`}
      className={cn(
        'flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-bosque hover:bg-white',
        className,
      )}
    >
      <Heart className={cn('h-5 w-5', fav && 'fill-alerta text-alerta')} aria-hidden />
    </button>
  )
}

/** Objetivo principal del producto, con su color. */
export function GoalChip({ product, className }: { product: Product; className?: string }) {
  const goals = useGoals()
  const slug = product.goalSlugs[0]
  if (!slug) return null
  const name = goals.data?.find((g) => g.slug === slug)?.name
  if (!name) return null
  return (
    <span className={cn('chip dose-fill', className)} style={doseVars(productDose(product))}>
      {name}
    </span>
  )
}

/** Tarjeta del catálogo: la tarjeta entera abre la ficha; Agregar usa la primera variante con stock. */
export function ProductCard({ product, eager }: { product: Product; eager?: boolean }) {
  const addToCart = useAddToCart()
  const variant = product.variants.find((v) => v.stock > 0) ?? product.variants[0]
  const soldOut = !inStock(product)
  const many = product.variants.length > 1
  const href = `/producto/${product.slug}`

  return (
    <article className="group relative flex w-full flex-col">
      <div
        className={cn(
          'relative aspect-[4/5] overflow-hidden rounded-tile',
          soldOut && 'opacity-60 grayscale-[.6]',
        )}
      >
        <ProductImage src={product.images[0]} alt={product.name} eager={eager} product={product} />
        <ProductBadges product={product} className="absolute left-3 top-3" />
        <GoalChip product={product} className="absolute bottom-3 left-3 shadow-sm" />
      </div>
      <FavoriteButton product={product} className="absolute right-2 top-2 z-10" />
      <p className="mt-3 text-sm text-bosque/70">{product.brand}</p>
      <h3 className="wide text-xl font-black leading-tight md:text-2xl">
        <Link
          to={href}
          className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4"
        >
          {product.name}
        </Link>
      </h3>
      <p className="mt-1 text-sm">
        {many ? `${product.variants.length} presentaciones` : variantLabel(variant)}
      </p>
      <div className="mt-auto flex items-end justify-between gap-3 pt-3">
        <PriceTag price={variant.price} previousPrice={variant.previousPrice} size="sm" from={many} />
        {many || soldOut ? (
          <Button asChild size="sm" variant="outline" className="relative z-10">
            <Link to={href} aria-label={`${soldOut ? 'Ver' : 'Elegir presentación de'} ${product.name}`}>
              {soldOut ? 'Ver' : 'Elegir'}
            </Link>
          </Button>
        ) : (
          <Button
            size="sm"
            className="relative z-10"
            onClick={() => addToCart(product, variant, 1)}
            aria-label={`Agregar ${product.name} al carrito`}
          >
            Agregar
          </Button>
        )}
      </div>
    </article>
  )
}

export function ProductGrid({ products, eagerFirst }: { products: Product[]; eagerFirst?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id} className="flex">
          <ProductCard product={p} eager={eagerFirst && i < 4} />
        </li>
      ))}
    </ul>
  )
}
