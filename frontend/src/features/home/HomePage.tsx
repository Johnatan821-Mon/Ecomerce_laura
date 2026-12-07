import { useQuery } from '@tanstack/react-query'
import { Search, Star } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { catalogApi, storeApi } from '@/api/catalog'
import { Seo } from '@/components/Seo'
import { Button } from '@/components/ui/button'
import { DoseLabel, DoseRow } from '@/components/ui/commerce'
import { Skeleton } from '@/components/ui/feedback'
import { Accordion } from '@/components/ui/overlay'
import { ProductArt } from '@/components/ProductArt'
import { ProductGrid } from '@/features/catalog/ProductCard'
import { useCategories, useContent, useGoals, useSettings } from '@/hooks/queries'
import type { Product } from '@/types'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/dates'
import { categoryDose, doseVars, goalDose, productDose } from '@/utils/dose'
import { formatCOP } from '@/utils/format'

function Block({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="container mt-20" aria-labelledby={title}>
      <div className="mb-8 flex items-end justify-between gap-4">
        <h2 id={title} className="section-title">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

type HomeOrder = 'destacados' | 'mas-vendidos' | 'novedades'

/** Primero los que tienen stock; si todavía no hay ninguno (catálogo recién cargado), los mismos sin filtrar. */
async function homeProducts(orden: HomeOrder, limite: number) {
  const inStock = await catalogApi.products({ orden, limite, stock: true })
  return inStock.items.length ? inStock : catalogApi.products({ orden, limite })
}

/** Foto del producto si la tiene; si no, el envase ilustrado. */
function ShowcaseArt({
  product,
  className,
  thumb,
}: {
  product: Product
  className?: string
  thumb?: boolean
}) {
  const src = product.images[0]
  if (src)
    return (
      <img src={src} alt="" className={cn('object-contain', className)} loading={thumb ? 'lazy' : 'eager'} />
    )
  return (
    <ProductArt
      name={thumb ? '' : product.name}
      brand={thumb ? '' : product.brand}
      categorySlug={product.categorySlug}
      dose={productDose(product)}
      className={className}
    />
  )
}

/** Vitrina: el panel toma el color del producto destacado; la persona cambia de producto con las miniaturas. */
function Showcase({ products }: { products: Product[] }) {
  const content = useContent()
  const goals = useGoals()
  const [i, setI] = useState(0)
  const banner = content.data?.banners[0]
  const p = products[Math.min(i, products.length - 1)]
  const dose = productDose(p)
  const from = Math.min(...p.variants.map((v) => v.price))
  const goalNames = p.goalSlugs.map((g) => goals.data?.find((x) => x.slug === g)?.name).filter(Boolean)

  return (
    <div
      className="panel dose-fill relative isolate overflow-hidden transition-colors duration-500"
      style={doseVars(dose)}
    >
      <div className="grid items-center gap-6 p-6 pb-4 md:p-12 md:pb-6 lg:grid-cols-[1fr_1fr]">
        <div className="pt-4 md:pt-8">
          {banner ? (
            <h1 className="text-[2.6rem] leading-[0.95] sm:text-5xl md:text-6xl xl:text-[5rem]">
              {banner.title}
            </h1>
          ) : (
            <Skeleton className="h-40 bg-white/30" />
          )}
          <p className="prose-width mt-5 text-lg">{banner?.text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to={`/producto/${p.slug}`}
              className="inline-flex h-14 items-center rounded-full px-8 text-lg font-bold"
              style={{ background: dose.ink, color: dose.hue }}
            >
              Ver {p.name}
            </Link>
            {banner && (
              <Link
                to={banner.ctaHref}
                className="inline-flex h-14 items-center rounded-full border-2 border-current px-8 text-lg font-bold"
              >
                {banner.ctaLabel}
              </Link>
            )}
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-md">
          <ShowcaseArt
            key={p.id}
            product={p}
            className="h-full w-full animate-rise-in drop-shadow-[0_24px_30px_rgba(18,61,45,.28)]"
          />
          <ul className="absolute right-0 top-6 flex flex-col items-end gap-2" aria-label={`Sobre ${p.name}`}>
            {goalNames.map((g) => (
              <li key={g} className="chip bg-white text-bosque shadow-sm">
                {g}
              </li>
            ))}
            <li className="chip bg-white text-bosque shadow-sm">
              {p.variants.length > 1 ? `Desde ${formatCOP(from)}` : formatCOP(from)}
            </li>
          </ul>
        </div>
      </div>

      {products.length > 1 && (
        <ul
          className="flex gap-2 overflow-x-auto px-6 pb-6 md:px-12 md:pb-10"
          aria-label="Productos destacados"
        >
          {products.map((x, n) => (
            <li key={x.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setI(n)}
                aria-pressed={n === i}
                aria-label={`Mostrar ${x.name}`}
                className={cn(
                  'flex h-20 w-20 items-center justify-center rounded-tile bg-white/85 transition-transform hover:bg-white',
                  n === i ? 'ring-4 ring-current' : 'opacity-80',
                )}
              >
                <ShowcaseArt product={x} thumb className="h-16 w-16" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Hero() {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const featured = useQuery({
    queryKey: ['products', 'home', 'destacados'],
    queryFn: () => homeProducts('destacados', 6),
  })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    navigate(q.trim() ? `/tienda?q=${encodeURIComponent(q.trim())}` : '/tienda')
  }

  return (
    <section className="container pt-4 md:pt-8">
      {featured.data?.items.length ? (
        <Showcase products={featured.data.items} />
      ) : (
        <Skeleton className="panel h-[62rem] sm:h-[52rem] lg:h-[38rem]" />
      )}
      <form onSubmit={submit} role="search" className="mx-auto mt-6 flex max-w-2xl gap-2">
        <label htmlFor="hero-q" className="sr-only">
          Buscar productos
        </label>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-bosque/50"
            aria-hidden
          />
          <input
            id="hero-q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Busca vitamina C, magnesio, proteína…"
            className="h-14 w-full rounded-full border-2 border-bosque bg-white pl-12 pr-4 text-base placeholder:text-bosque/45"
          />
        </div>
        <Button type="submit" size="lg">
          Buscar
        </Button>
      </form>
    </section>
  )
}

function Promo() {
  const content = useContent()
  const promo = content.data?.promo
  // Mientras carga se reserva el espacio para que el resto de la página no salte.
  if (content.isPending)
    return (
      <div className="container mt-14">
        <Skeleton className="panel h-36" />
      </div>
    )
  if (!promo) return null
  return (
    <section className="container mt-14">
      <Link
        to={promo.href}
        className="panel flex flex-col justify-between gap-3 bg-capsula p-6 hover:brightness-95 md:flex-row md:items-center md:p-10"
      >
        <div>
          <h2 className="wide text-3xl font-black leading-none md:text-4xl">{promo.title}</h2>
          <p className="mt-2 max-w-2xl">{promo.text}</p>
        </div>
        <p className="shrink-0 font-bold">Hasta el {formatDate(promo.endsAt)}</p>
      </Link>
    </section>
  )
}

function Goals() {
  const goals = useGoals()
  if (!goals.data?.length) return null
  return (
    <Block title="Compra por objetivo">
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {goals.data.map((g) => (
          <li key={g.id}>
            <Link
              to={`/tienda?objetivo=${g.slug}`}
              style={doseVars(goalDose(g.slug))}
              className="panel dose-fill group flex h-full min-h-28 flex-col justify-between p-5 md:min-h-48 md:p-7"
            >
              <span className="md:wide text-lg font-black leading-[0.95] sm:text-2xl md:text-3xl">
                {g.name}
              </span>
              <span className="text-sm font-bold underline-offset-4 group-hover:underline">
                Ver productos
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Block>
  )
}

function Categories() {
  const cats = useCategories()
  return (
    <Block title="Categorías">
      <ul className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {(cats.data ?? []).map((c) => {
          const d = categoryDose(c.slug)
          return (
            <li key={c.id}>
              <Link
                to={`/tienda/${c.slug}`}
                style={doseVars(d)}
                className="dose-soft group flex items-center gap-3 rounded-tile p-3 pr-4 md:gap-5 md:p-4"
              >
                <span className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-card md:h-28 md:w-28">
                  {c.image ? (
                    <img src={c.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <ProductArt name="" brand="" categorySlug={c.slug} dose={d} className="h-[85%] w-[85%]" />
                  )}
                </span>
                <span className="wide text-lg font-black leading-tight group-hover:underline md:text-2xl">
                  {c.name}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </Block>
  )
}

function ProductRow({
  title,
  orden,
  href,
}: {
  title: string
  orden: 'mas-vendidos' | 'novedades'
  href: string
}) {
  const q = useQuery({
    queryKey: ['products', 'home', orden],
    queryFn: () => homeProducts(orden, 4),
  })
  return (
    <Block
      title={title}
      action={
        <Link to={href} className="link shrink-0">
          Ver todos
        </Link>
      }
    >
      {q.data ? (
        <ProductGrid products={q.data.items} />
      ) : (
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="aspect-[4/5]" />
          ))}
        </div>
      )}
    </Block>
  )
}

const steps = [
  {
    title: 'Elige',
    text: 'Agrega productos al carrito. Ves el precio, el envío a tu ciudad y el total antes de pedir.',
  },
  {
    title: 'Envía por WhatsApp',
    text: 'Llenas tus datos de envío y el pedido llega a nuestro WhatsApp con un código.',
  },
  {
    title: 'Recibe en casa',
    text: 'Te confirmamos pago y envío por el chat, y despachamos con número de guía.',
  },
]

function HowItWorks() {
  const { settings } = useSettings()
  return (
    <DoseLabel
      title="Cómo funciona"
      subtitle="Porción: un pedido · Envases por pedido: los que quieras"
      className="mx-auto w-full max-w-md shadow-[8px_8px_0_#123D2D]"
    >
      <DoseRow label={<b>Envío</b>} value="A todo Colombia" thick />
      <DoseRow label={<b>Pedido</b>} value="Por WhatsApp" />
      <DoseRow label={<b>Pago</b>} value="Lo acuerdas con nosotros" />
      <DoseRow label={<b>Registro sanitario</b>} value="Visible en cada producto" />
      <DoseRow label={<b>Cuenta</b>} value="Opcional" />
      <DoseRow
        label={<b>Envío gratis</b>}
        value={
          settings.freeShippingFrom ? `Desde ${formatCOP(settings.freeShippingFrom)}` : 'Según promoción'
        }
        thick
      />
      <p className="border-t border-bosque pt-2 text-xs">Atención: {settings.hours}.</p>
    </DoseLabel>
  )
}

function Reviews() {
  const reviews = useQuery({ queryKey: ['reviews', 'home'], queryFn: () => storeApi.reviews(undefined, 6) })
  if (!reviews.data?.length) return null
  return (
    <Block title="Reseñas de pedidos entregados">
      <ul className="grid gap-6 md:grid-cols-3">
        {reviews.data.map((r) => (
          <li key={r.id} className="rounded-tile bg-nube p-5">
            <p className="flex gap-0.5" aria-label={`${r.rating} de 5 estrellas`}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={n <= r.rating ? 'h-4 w-4 fill-capsula text-bosque' : 'h-4 w-4 text-bosque/30'}
                  aria-hidden
                />
              ))}
            </p>
            <p className="mt-2">{r.text}</p>
            <p className="mt-2 text-sm text-bosque/70">
              {r.name}, {r.city} · compró {r.productName}
            </p>
          </li>
        ))}
      </ul>
    </Block>
  )
}

export default function HomePage() {
  const content = useContent()
  const sections = content.data?.sections
  return (
    <>
      <Seo
        description="Productos de bienestar con envío a todo Colombia. Arma tu pedido y envíalo por WhatsApp."
        path="/"
      />
      <Hero />
      <Promo />
      {sections?.goals !== false && <Goals />}
      <Categories />
      {sections?.bestSellers !== false && (
        <ProductRow title="Más vendidos" orden="mas-vendidos" href="/tienda?orden=mas-vendidos" />
      )}
      {sections?.newArrivals !== false && (
        <ProductRow title="Novedades" orden="novedades" href="/tienda?orden=novedades" />
      )}

      <Block title="Cómo comprar">
        <div className="grid items-start gap-10 lg:grid-cols-[1.4fr_1fr]">
          <ol className="grid gap-8 sm:grid-cols-3 lg:grid-cols-1 lg:gap-6">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-5">
                <span
                  className="num flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cobalto text-2xl font-black text-white"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-2xl">{s.title}</h3>
                  <p className="mt-1 text-bosque/80">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <HowItWorks />
        </div>
      </Block>

      {sections?.reviews !== false && <Reviews />}

      {!!content.data?.faqs.length && (
        <Block title="Preguntas frecuentes">
          <div className="max-w-3xl">
            <Accordion items={content.data.faqs.map((f) => ({ q: f.q, a: f.a }))} />
          </div>
        </Block>
      )}
    </>
  )
}
