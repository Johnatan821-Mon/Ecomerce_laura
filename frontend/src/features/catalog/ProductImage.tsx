import { Capsule } from '@/components/brand'
import { ProductArt } from '@/components/ProductArt'
import type { Product } from '@/types'
import { cn } from '@/utils/cn'
import { doseVars, productDose } from '@/utils/dose'

/**
 * Foto del producto completa (sin recortar) sobre fondo blanco, como en los marketplaces: las fotos son
 * frascos recortados. Sin foto (plan §8), el envase ilustrado sobre el halo de su color.
 * `product` es opcional: las categorías sin foto usan la cápsula de marca.
 */
export function ProductImage({
  src,
  alt,
  className,
  eager,
  product,
}: {
  src?: string
  alt: string
  className?: string
  eager?: boolean
  product?: Pick<Product, 'name' | 'brand' | 'categorySlug' | 'goalSlugs'>
}) {
  const dose = product ? productDose(product) : null
  return (
    <div
      className={cn(
        'flex h-full w-full items-center justify-center',
        src ? 'bg-white' : 'dose-halo',
        className,
      )}
      style={dose && !src ? doseVars(dose) : undefined}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-contain p-[8%]"
        />
      ) : product && dose ? (
        <ProductArt
          name={product.name}
          brand={product.brand}
          categorySlug={product.categorySlug}
          dose={dose}
          label={`${alt} (ilustración, foto pendiente)`}
          className="h-[78%] w-[78%] drop-shadow-sm"
        />
      ) : (
        <div
          role="img"
          aria-label={`${alt} (foto pendiente)`}
          className="flex h-full w-full items-center justify-center"
        >
          <Capsule className="h-1/4 w-1/4 text-bosque/20" />
        </div>
      )}
    </div>
  )
}
