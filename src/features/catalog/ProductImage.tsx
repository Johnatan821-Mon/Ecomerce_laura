import { Capsule } from '@/components/brand'
import { cn } from '@/utils/cn'

/** Foto del producto o un marcador mientras el cliente entrega fotos propias (plan §8). */
export function ProductImage({
  src,
  alt,
  className,
  eager,
}: {
  src?: string
  alt: string
  className?: string
  eager?: boolean
}) {
  if (src)
    return (
      <img
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={cn('h-full w-full object-cover', className)}
      />
    )
  return (
    <div
      role="img"
      aria-label={`${alt} (foto pendiente)`}
      className={cn('flex h-full w-full items-center justify-center bg-menta', className)}
    >
      <Capsule className="h-1/4 w-1/4 text-bosque/20" />
    </div>
  )
}
