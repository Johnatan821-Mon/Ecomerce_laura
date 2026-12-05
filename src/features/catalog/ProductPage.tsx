import { useQuery } from '@tanstack/react-query'
import { ShieldCheck, Star } from 'lucide-react'
import { useState, type MouseEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { catalogApi, storeApi } from '@/api/catalog'
import { Seo } from '@/components/Seo'
import { Button } from '@/components/ui/button'
import { NutritionLabel, PriceTag, QuantityStepper } from '@/components/ui/commerce'
import { PageLoader } from '@/components/ui/feedback'
import { Modal, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/overlay'
import { WhatsAppIcon } from '@/components/WhatsAppFab'
import { useAddToCart } from '@/features/cart/useAddToCart'
import { useCategories, useGoals } from '@/hooks/queries'
import { useCart } from '@/store/cart'
import type { Variant } from '@/types'
import { variantLabel } from '@/utils/catalog'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/dates'
import { productDescription, productJsonLd, productTitle } from '@/utils/seo'
import { NotFound } from '../content/Pending'
import { FavoriteButton, ProductBadges, ProductGrid } from './ProductCard'
import { ProductImage } from './ProductImage'

function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0)
  const [zoom, setZoom] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')
  const src = images[i]
  const move = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`)
  }
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-card">
        {src ? (
          <button
            type="button"
            className="group h-full w-full cursor-zoom-in"
            onClick={() => setZoom(true)}
            onMouseMove={move}
            aria-label={`Ampliar foto de ${name}`}
          >
            <img
              src={src}
              alt={name}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-150"
              style={{ transformOrigin: origin }}
            />
          </button>
        ) : (
          <ProductImage alt={name} />
        )}
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-2" aria-label="Fotos">
          {images.map((img, n) => (
            <li key={img}>
              <button
                type="button"
                onClick={() => setI(n)}
                aria-label={`Ver foto ${n + 1}`}
                aria-current={n === i}
                className={cn(
                  'h-16 w-16 overflow-hidden rounded-card border-2',
                  n === i ? 'border-bosque' : 'border-transparent',
                )}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Modal open={zoom} onOpenChange={setZoom} title={name} size="lg">
        {src && <img src={src} alt={name} className="w-full" />}
      </Modal>
    </div>
  )
}

function VariantPicker({
  variants,
  value,
  onChange,
}: {
  variants: Variant[]
  value: Variant
  onChange: (v: Variant) => void
}) {
  if (variants.length < 2) return <p className="mt-4 font-semibold">{variantLabel(value)}</p>
  return (
    <fieldset className="mt-6">
      <legend className="mb-2 font-semibold">Presentación</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup">
        {variants.map((v) => {
          const on = v.id === value.id
          return (
            <button
              key={v.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(v)}
              className={cn(
                'rounded-full border-2 px-4 py-2 font-semibold',
                on ? 'border-bosque bg-bosque text-white' : 'border-line hover:border-bosque',
                v.stock === 0 && !on && 'text-bosque/50 line-through',
              )}
            >
              {variantLabel(v)}
              {v.stock === 0 && <span className="sr-only"> (agotado)</span>}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export default function ProductPage() {
  const { slug = '' } = useParams()
  const [sp, setSp] = useSearchParams()
  const navigate = useNavigate()
  const addToCart = useAddToCart()
  const product = useQuery({
    queryKey: ['product', slug],
    queryFn: () => catalogApi.product(slug),
    retry: false,
  })
  const reviews = useQuery({
    queryKey: ['reviews', product.data?.id],
    queryFn: () => storeApi.reviews(product.data!.id, 10),
    enabled: !!product.data,
  })
  const cats = useCategories()
  const goals = useGoals()
  const [qty, setQty] = useState(1)
  const inCart = useCart((s) => s.lines)

  if (product.isPending) return <PageLoader />
  if (product.isError) return <NotFound />
  const p = product.data
  const variant =
    p.variants.find((v) => v.id === sp.get('variante')) ??
    p.variants.find((v) => v.stock > 0) ??
    p.variants[0]
  const already = inCart.find((l) => l.variantId === variant.id)?.quantity ?? 0
  const available = Math.max(0, variant.stock - already)
  const soldOut = variant.stock === 0
  const quantity = Math.min(qty, Math.max(1, available))
  const category = cats.data?.find((c) => c.slug === p.categorySlug)
  const pickVariant = (v: Variant) => {
    setQty(1)
    setSp({ variante: v.id }, { replace: true })
  }
  const add = (go?: boolean) => {
    addToCart(p, variant, quantity, { open: !go })
    if (go) navigate('/pedido')
  }

  return (
    <div className="container py-8 pb-28 md:pb-8">
      <Seo
        title={productTitle(p)}
        description={productDescription(p)}
        path={`/producto/${p.slug}`}
        image={p.images[0]}
        jsonLd={productJsonLd(p, import.meta.env.VITE_SITE_URL ?? '')}
      />
      <nav aria-label="Ruta" className="text-sm text-bosque/70">
        <Link to="/tienda" className="hover:underline">
          Tienda
        </Link>
        {category && (
          <>
            {' / '}
            <Link to={`/tienda/${category.slug}`} className="hover:underline">
              {category.name}
            </Link>
          </>
        )}
        {' / '}
        <span aria-current="page">{p.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="relative">
          <Gallery images={p.images} name={p.name} />
          <ProductBadges product={p} className="absolute left-3 top-3" />
          <FavoriteButton product={p} className="absolute right-3 top-3" />
        </div>

        <div>
          <p className="text-bosque/70">{p.brand}</p>
          <h1 className="text-5xl leading-none md:text-6xl">{p.name}</h1>
          {p.goalSlugs.length > 0 && (
            <p className="mt-3 flex flex-wrap gap-2 text-sm">
              {p.goalSlugs.map((g) => (
                <Link
                  key={g}
                  to={`/tienda?objetivo=${g}`}
                  className="rounded-full bg-menta px-3 py-1 font-semibold hover:bg-menta-dark"
                >
                  {goals.data?.find((x) => x.slug === g)?.name ?? g}
                </Link>
              ))}
            </p>
          )}

          <VariantPicker variants={p.variants} value={variant} onChange={pickVariant} />
          <PriceTag price={variant.price} previousPrice={variant.previousPrice} size="lg" className="mt-6" />

          <p
            aria-live="polite"
            className={cn(
              'mt-2 font-semibold',
              soldOut || variant.stock <= 5 ? 'text-alerta' : 'text-whatsapp',
            )}
          >
            {soldOut
              ? 'Agotado. Escríbenos por WhatsApp para saber cuándo llega.'
              : variant.stock <= 5
                ? `Quedan ${variant.stock} unidades`
                : 'Disponible'}
          </p>

          {!soldOut && (
            <div className="mt-6 hidden flex-wrap items-center gap-3 md:flex">
              <QuantityStepper value={quantity} onChange={setQty} max={Math.max(1, available)} />
              <Button size="lg" onClick={() => add()} disabled={available === 0}>
                Agregar al carrito
              </Button>
              <Button size="lg" variant="whatsapp" onClick={() => add(true)} disabled={available === 0}>
                <WhatsAppIcon className="h-5 w-5" />
                Pedir ahora
              </Button>
            </div>
          )}
          {available === 0 && !soldOut && (
            <p className="mt-2 text-sm">Ya tienes en el carrito todas las unidades disponibles.</p>
          )}

          <div className="mt-6 flex items-start gap-3 border-y-2 border-bosque py-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <div className="text-sm">
              {p.invima ? (
                <p>
                  <b>Registro sanitario INVIMA:</b> {p.invima}
                </p>
              ) : (
                <p>Producto sin registro sanitario obligatorio.</p>
              )}
              {p.legend && <p className="mt-1">{p.legend}</p>}
              <p className="mt-1 text-bosque/70">Código {variant.sku}</p>
            </div>
          </div>

          <Tabs defaultValue="descripcion" className="mt-8">
            <TabsList>
              <TabsTrigger value="descripcion">Descripción</TabsTrigger>
              <TabsTrigger value="uso">Modo de uso</TabsTrigger>
              <TabsTrigger value="ingredientes">Ingredientes</TabsTrigger>
              <TabsTrigger value="advertencias">Advertencias</TabsTrigger>
            </TabsList>
            <TabsContent value="descripcion" className="prose-width space-y-3 py-5">
              <p className="whitespace-pre-line">{p.description}</p>
              {p.benefits.length > 0 && (
                <ul className="list-disc space-y-1 pl-5">
                  {p.benefits.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </TabsContent>
            <TabsContent value="uso" className="prose-width whitespace-pre-line py-5">
              {p.usage}
            </TabsContent>
            <TabsContent value="ingredientes" className="space-y-5 py-5">
              <p className="prose-width whitespace-pre-line">{p.ingredients}</p>
              {p.nutrition?.length ? <NutritionLabel serving={p.servingSize} rows={p.nutrition} /> : null}
            </TabsContent>
            <TabsContent value="advertencias" className="prose-width whitespace-pre-line py-5">
              {p.warnings}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {!!reviews.data?.length && (
        <section className="mt-16" aria-labelledby="resenas">
          <h2 id="resenas" className="border-b-4 border-bosque pb-3 text-3xl">
            Reseñas de compradores
          </h2>
          <ul className="mt-6 grid gap-6 md:grid-cols-2">
            {reviews.data.map((r) => (
              <li key={r.id}>
                <p className="flex gap-0.5" aria-label={`${r.rating} de 5 estrellas`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className={n <= r.rating ? 'h-4 w-4 fill-capsula' : 'h-4 w-4 text-bosque/30'}
                      aria-hidden
                    />
                  ))}
                </p>
                <p className="mt-1">{r.text}</p>
                <p className="mt-1 text-sm text-bosque/70">
                  {r.name}, {r.city} · {formatDate(r.createdAt)} · pedido entregado
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {p.related.length > 0 && (
        <section className="mt-16" aria-labelledby="relacionados">
          <h2 id="relacionados" className="mb-6 border-b-4 border-bosque pb-3 text-3xl">
            También te puede servir
          </h2>
          <ProductGrid products={p.related} />
        </section>
      )}

      {/* Móvil: el botón de pedido queda fijo abajo (plan §6). */}
      {!soldOut && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t-2 border-bosque bg-papel p-3 md:hidden">
          <QuantityStepper size="sm" value={quantity} onChange={setQty} max={Math.max(1, available)} />
          <Button
            className="flex-1"
            onClick={() => add()}
            disabled={available === 0}
            aria-label={`Agregar ${p.name} al carrito`}
          >
            Agregar
          </Button>
          <Button
            variant="whatsapp"
            size="icon"
            onClick={() => add(true)}
            disabled={available === 0}
            aria-label={`Pedir ${p.name} ahora por WhatsApp`}
          >
            <WhatsAppIcon className="h-5 w-5" />
          </Button>
        </div>
      )}
    </div>
  )
}
