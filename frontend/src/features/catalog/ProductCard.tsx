import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/feedback'
import { useAddToCart } from '@/features/cart/useAddToCart'
import { useGoals } from '@/hooks/queries'
import { useWishlist } from '@/store/wishlist'
import type { Product } from '@/types'
import { inStock, variantLabel } from '@/utils/catalog'
import { cn } from '@/utils/cn'
import { formatCOP } from '@/utils/format'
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

/**
 * Tarjeta del catálogo, al estilo de los marketplaces: el frasco completo sobre blanco, el nombre en dos
 * líneas, el precio grande con el descuento en % y el botón abajo. La tarjeta entera abre la ficha; Agregar
 * usa la primera variante con stock.
 */
export function ProductCard({ product, eager }: { product: Product; eager?: boolean }) {
  const addToCart = useAddToCart()
  const variant = product.variants.find((v) => v.stock > 0) ?? product.variants[0]
  const soldOut = !inStock(product)
  const many = product.variants.length > 1
  const href = `/producto/${product.slug}`
  const prev =
    variant.previousPrice && variant.previousPrice > variant.price ? variant.previousPrice : undefined
  const off = prev ? Math.round((1 - variant.price / prev) * 100) : 0

  return (
    <article className="group relative flex w-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-[0_1px_2px_rgba(18,61,45,.08)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(18,61,45,.14)]">
      <div className="relative aspect-square border-b border-line/60">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          eager={eager}
          product={product}
          className={cn(
            'transition-transform duration-300 group-hover:scale-[1.03]',
            soldOut && 'opacity-75',
          )}
        />
        <ProductBadges product={product} className="absolute left-2 top-2" />
      </div>
      <FavoriteButton
        product={product}
        className="absolute right-2 top-2 z-10 h-9 w-9 shadow-sm md:opacity-0 md:focus-visible:opacity-100 md:group-hover:opacity-100"
      />
      <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-bosque/60">{product.brand}</p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.7rem] text-[15px] leading-snug text-bosque">
          <Link to={href} className="after:absolute after:inset-0 group-hover:text-cobalto">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-xs text-bosque/60">
          {many ? `${product.variants.length} presentaciones` : variantLabel(variant)}
        </p>
        <div className="mt-3">
          {prev && (
            <s className="num block text-xs text-bosque/50">
              <span className="sr-only">Antes: </span>
              {formatCOP(prev)}
            </s>
          )}
          <p className="flex flex-wrap items-baseline gap-x-2">
            {many && <span className="text-xs text-bosque/60">Desde</span>}
            <span className={cn('num text-2xl font-medium tracking-tight', soldOut && 'text-bosque/60')}>
              <span className="sr-only">{prev ? 'Precio actual: ' : 'Precio: '}</span>
              {formatCOP(variant.price)}
            </span>
            {off > 0 && <span className="text-sm font-semibold text-whatsapp">{off}% OFF</span>}
          </p>
          <p className={cn('mt-1 text-xs font-semibold', soldOut ? 'text-alerta' : 'text-whatsapp')}>
            {soldOut ? 'Sin stock por ahora' : 'Disponible'}
          </p>
        </div>
        <GoalChip product={product} className="mt-3 self-start text-xs" />
        <div className="mt-auto pt-4">
          {many || soldOut ? (
            <Button asChild size="sm" variant="outline" className="relative z-10 w-full">
              <Link to={href} aria-label={`${soldOut ? 'Ver' : 'Elegir presentación de'} ${product.name}`}>
                {soldOut ? 'Ver producto' : 'Elegir presentación'}
              </Link>
            </Button>
          ) : (
            <Button
              size="sm"
              className="relative z-10 w-full"
              onClick={() => addToCart(product, variant, 1)}
              aria-label={`Agregar ${product.name} al carrito`}
            >
              Agregar al carrito
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ products, eagerFirst }: { products: Product[]; eagerFirst?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id} className="flex">
          <ProductCard product={p} eager={eagerFirst && i < 4} />
        </li>
      ))}
    </ul>
  )
}
