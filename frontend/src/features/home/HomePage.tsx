import { useQueries, useQuery } from '@tanstack/react-query'
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart, Search, ShoppingBag, Star } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { catalogApi, storeApi } from '@/api/catalog'
import { ProductArt } from '@/components/ProductArt'
import { Seo } from '@/components/Seo'
import { DoseLabel, DoseRow } from '@/components/ui/commerce'
import { Skeleton } from '@/components/ui/feedback'
import { Accordion } from '@/components/ui/overlay'
import { useAddToCart } from '@/features/cart/useAddToCart'
import { useCategories, useContent, useGoals, useSettings } from '@/hooks/queries'
import { StoreHeader } from '@/layouts/StoreHeader'
import { useWishlist } from '@/store/wishlist'
import type { Product } from '@/types'
import { inStock, variantLabel } from '@/utils/catalog'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/dates'
import { categoryDose, doseVars, goalDeep, productDeep, productDose } from '@/utils/dose'
import { formatCOP } from '@/utils/format'
import { waLink } from '@/utils/whatsapp'

/*
 * Home con el estilo de la landing de diseño (Healthy Dose · Landing home): hero de color que cambia con
 * cada producto, tinta morada, tarjetas muy redondeadas y botones en píldora. Todo el contenido sale del
 * panel (banners, promo, objetivos, categorías, productos, reseñas y preguntas).
 */

type HomeOrder = 'destacados' | 'mas-vendidos' | 'novedades'

/** Primero los que tienen stock; si todavía no hay ninguno (catálogo recién cargado), los mismos sin filtrar. */
async function homeProducts(orden: HomeOrder, limite: number) {
  const inStockPage = await catalogApi.products({ orden, limite, stock: true })
  return inStockPage.items.length ? inStockPage : catalogApi.products({ orden, limite })
}

const fromPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price))
const priceLabel = (p: Product) =>
  p.variants.length > 1 ? `Desde ${formatCOP(fromPrice(p))}` : formatCOP(fromPrice(p))

function useGoalName() {
  const goals = useGoals()
  return (p: Product) => goals.data?.find((g) => g.slug === p.goalSlugs[0])?.name
}

/** Foto recortada del producto; si no tiene, el envase ilustrado. */
function Bottle({ product, className, eager }: { product: Product; className?: string; eager?: boolean }) {
  const src = product.images[0]
  if (src)
    return (
      <img
        src={src}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className={cn('w-auto object-contain', className)}
      />
    )
  return (
    <ProductArt
      name={product.name}
      brand={product.brand}
      categorySlug={product.categorySlug}
      dose={productDose(product)}
      className={cn('aspect-[3/4]', className)}
    />
  )
}

function SectionHead({
  id,
  title,
  kicker,
  action,
}: {
  id: string
  title: string
  kicker?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
      <div className="flex flex-col gap-3">
        {kicker && (
          <span className="self-start rounded-full bg-tinta px-3.5 py-1.5 text-sm font-bold text-white">
            {kicker}
          </span>
        )}
        <h2 id={id} className="landing-title">
          {title}
        </h2>
      </div>
      {action}
    </div>
  )
}

/* Fondos de la landing: cada bloque es un color fuerte seguido de su versión suave, unidos por una ola. */
const LILA = '#EDE4FA'
const VERDE = '#2E7D4F'
const MENTA = '#DDF0E3'
const AZUL = '#1F6FB0'
const CELESTE = '#DCEBF7'
const CREMA = '#FFF3E6'
const DURAZNO = '#FCE3D3'
const TINTA = '#2A1F33'

const WAVE =
  'M0 120 C120 120 150 40 260 40 C380 40 380 130 520 130 C640 130 660 10 800 10 C930 10 950 110 1080 110 C1200 110 1230 60 1300 60 C1350 60 1380 80 1400 90 L1400 200 L0 200 Z'

/** Ola al pie de un bloque, del color del bloque que sigue: así las dos secciones se leen como una sola. */
function Wave({ fill, flip }: { fill: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1400 200"
      preserveAspectRatio="none"
      className={cn(
        'pointer-events-none absolute inset-x-0 -bottom-px block h-[110px] w-full md:h-[150px]',
        flip && '-scale-x-100',
      )}
    >
      <path fill={fill} d={WAVE} />
    </svg>
  )
}

/**
 * Bloque de color con esquinas grandes. `round` dice qué esquinas van redondeadas: un bloque fuerte
 * redondea arriba y termina en `wave`; el suave que lo sigue va pegado (`attached`) y redondea abajo.
 */
function Band({
  tone,
  dark,
  round = 'all',
  wave,
  attached,
  className,
  children,
  ...rest
}: {
  tone: string
  dark?: boolean
  round?: 'all' | 'top' | 'bottom'
  wave?: { fill: string; flip?: boolean }
  attached?: boolean
  className?: string
  children: ReactNode
  id?: string
  'aria-labelledby'?: string
}) {
  return (
    <section
      {...rest}
      className={cn(
        'relative mx-2 overflow-hidden md:mx-4',
        attached ? 'mt-0 pt-4 md:pt-6' : 'mt-16 pt-16 md:mt-24 md:pt-20',
        wave ? 'pb-[150px] md:pb-[200px]' : 'pb-16 md:pb-20',
        round === 'all' && 'rounded-hero',
        round === 'top' && 'rounded-t-hero',
        round === 'bottom' && 'rounded-b-hero',
        dark ? 'text-white' : 'text-tinta',
      )}
      style={{ backgroundColor: tone }}
    >
      <div className={cn('landing-container relative z-[1]', className)}>{children}</div>
      {wave && <Wave fill={wave.fill} flip={wave.flip} />}
    </section>
  )
}

function SeeAll({ to, dark }: { to: string; dark?: boolean }) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex shrink-0 items-center gap-2.5 rounded-full border-2 py-2.5 pl-5 pr-2.5 font-bold',
        dark
          ? 'border-white text-white hover:bg-white hover:text-tinta'
          : 'border-tinta text-tinta hover:bg-tinta hover:text-white',
      )}
    >
      Ver todos
      <span
        className={cn(
          'flex h-7 w-7 items-center justify-center rounded-full',
          dark ? 'bg-white text-tinta' : 'bg-tinta text-white',
        )}
      >
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
      </span>
    </Link>
  )
}

/* ------------------------------------------------------------------ Hero */

function Showcase({ products, total, brands }: { products: Product[]; total?: number; brands?: number }) {
  const content = useContent()
  const { settings } = useSettings()
  const goalName = useGoalName()
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(true)
  const [paused, setPaused] = useState(false)
  const n = products.length
  const p = products[i % n]
  const next1 = products[(i + 1) % n]
  const next2 = products[(i + 2) % n]
  const banner = content.data?.banners[0]
  const bg = productDeep(p)

  // Cambia de producto cada 5 s; se detiene si la persona elige uno, pasa el mouse o prefiere menos movimiento.
  useEffect(() => {
    if (!auto || paused || n < 2) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = window.setInterval(() => setI((x) => (x + 1) % n), 5000)
    return () => window.clearInterval(t)
  }, [auto, paused, n])

  const go = (k: number) => {
    setAuto(false)
    setI((k + n) % n)
  }
  const pad = (x: number) => String(x).padStart(2, '0')

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Productos destacados"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative isolate overflow-hidden rounded-t-hero px-5 pt-3 text-white transition-colors duration-700 md:px-8"
      style={{ backgroundColor: bg }}
    >
      <StoreHeader variant="hero" />

      <div className="relative z-[2] flex flex-wrap items-center gap-6 pt-2 md:pt-6">
        <div className="flex max-w-[520px] flex-[1_1_380px] flex-col gap-6 pb-10 md:pb-[150px]">
          {banner ? (
            <h1 className="landing-h1 text-[2.75rem] sm:text-6xl xl:text-[4.75rem]">{banner.title}</h1>
          ) : (
            <Skeleton className="h-40 bg-white/25" />
          )}
          {banner?.text && <p className="max-w-[42ch] text-lg leading-relaxed">{banner.text}</p>}
          <div className="flex flex-wrap gap-3">
            <Link
              to={banner?.ctaHref ?? '/tienda'}
              className="inline-flex h-14 items-center rounded-full bg-white px-7 text-base font-bold text-tinta hover:bg-crema"
            >
              {banner?.ctaLabel ?? 'Ver la tienda'}
            </Link>
            <a
              href={waLink('Hola Healthy Dose, quiero hacer un pedido.', settings.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-14 items-center rounded-full border-2 border-white px-6 text-base font-bold hover:bg-white/10"
            >
              Pedir por WhatsApp
            </a>
          </div>
        </div>

        <div className="relative flex min-h-[340px] flex-[1_1_480px] items-end justify-center gap-2 md:min-h-[520px]">
          {n > 1 && (
            <div className="absolute right-0 top-0 z-10 flex gap-2" role="group" aria-label="Elegir producto">
              {products.map((x, k) => (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => go(k)}
                  aria-label={`Ver ${x.name}`}
                  aria-pressed={k === i % n}
                  className={cn(
                    'h-[30px] w-[30px] rounded-full transition-transform hover:scale-110',
                    k === i % n ? 'border-[3px] border-white' : 'border-2 border-white/55',
                  )}
                  style={{ backgroundColor: productDeep(x) }}
                />
              ))}
            </div>
          )}
          <Link
            to={`/producto/${p.slug}`}
            className="mb-16 flex shrink-0 justify-center md:mb-[70px]"
            aria-label={`Ver ${p.name}`}
          >
            <Bottle
              key={p.id}
              product={p}
              eager
              className="landing-bottle h-[260px] animate-rise-in drop-shadow-[0_30px_30px_rgba(42,31,51,.35)] md:h-[430px]"
            />
          </Link>
          {n > 2 && (
            <>
              <Bottle
                key={`a${next1.id}`}
                product={next1}
                className="landing-bottle mb-24 hidden h-[250px] opacity-90 drop-shadow-[0_18px_18px_rgba(42,31,51,.3)] lg:block"
              />
              <Bottle
                key={`b${next2.id}`}
                product={next2}
                className="landing-bottle mb-28 hidden h-[160px] opacity-80 blur-[1.5px] xl:block"
              />
            </>
          )}
        </div>
      </div>

      <svg
        aria-hidden
        viewBox="0 0 1400 200"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 z-[1] block h-[120px] w-full md:h-[190px]"
      >
        <path fill={LILA} d={WAVE} />
      </svg>

      <div className="relative z-[3] flex flex-wrap items-center justify-end gap-4 pb-6 text-tinta md:justify-between">
        <p className="hidden text-[15px] leading-snug md:block">
          {total ? (
            <>
              <strong className="text-[17px]">{total} productos</strong>
              {!!brands && (
                <>
                  <br />
                  de {brands} marcas originales
                </>
              )}
            </>
          ) : (
            <strong className="text-[17px]">Envío a todo Colombia</strong>
          )}
        </p>
        <p aria-live="polite" className="sr-only text-center text-[15px] md:not-sr-only">
          <strong>{p.name}</strong>
          <br />
          {[goalName(p), priceLabel(p)].filter(Boolean).join(' · ')}
        </p>
        {n > 1 && (
          <div className="flex items-center gap-2.5">
            <span className="num text-sm">
              {pad((i % n) + 1)} / {pad(n)}
            </span>
            <button
              type="button"
              onClick={() => go(i - 1)}
              aria-label="Producto anterior"
              className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-tinta hover:bg-tinta hover:text-white"
            >
              <ChevronLeft className="h-[18px] w-[18px]" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(i + 1)}
              aria-label="Producto siguiente"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-tinta text-white hover:bg-tinta-soft"
            >
              <ChevronRight className="h-[18px] w-[18px]" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

function Hero({ showGoals }: { showGoals: boolean }) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const featured = useQuery({
    queryKey: ['products', 'home', 'destacados'],
    queryFn: () => homeProducts('destacados', 5),
  })
  const stats = useQuery({
    queryKey: ['products', 'home', 'stats'],
    queryFn: () => catalogApi.products({ limite: 1 }),
  })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    navigate(q.trim() ? `/tienda?q=${encodeURIComponent(q.trim())}` : '/tienda')
  }

  return (
    <div className="px-2 pt-2 md:px-4 md:pt-4">
      {featured.data?.items.length ? (
        <Showcase
          products={featured.data.items}
          total={stats.data?.total}
          brands={stats.data?.facets.brands.length}
        />
      ) : (
        <Skeleton className="h-[46rem] rounded-t-hero md:h-[44rem]" />
      )}
      {showGoals ? (
        <GoalsCarousel />
      ) : (
        <div className="h-8 rounded-b-hero" style={{ backgroundColor: LILA }} />
      )}
      <form onSubmit={submit} role="search" className="mx-auto mt-8 flex max-w-2xl gap-2 px-2">
        <label htmlFor="hero-q" className="sr-only">
          Buscar productos
        </label>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-tinta-muted"
            aria-hidden
          />
          <input
            id="hero-q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Busca vitamina C, magnesio, melatonina…"
            className="h-14 w-full rounded-full border-2 border-tinta bg-white pl-12 pr-4 text-base text-tinta placeholder:text-tinta-muted"
          />
        </div>
        <button
          type="submit"
          className="h-14 shrink-0 rounded-full bg-tinta px-7 font-bold text-white hover:bg-tinta-soft"
        >
          Buscar
        </button>
      </form>
    </div>
  )
}

/* ------------------------------------------------------------------ Secciones */

function Promo() {
  const content = useContent()
  const promo = content.data?.promo
  // Mientras carga se reserva el espacio para que el resto de la página no salte.
  if (content.isPending)
    return (
      <div className="landing-container mt-10">
        <Skeleton className="h-36 rounded-panel" />
      </div>
    )
  if (!promo) return null
  return (
    <section className="landing-container mb-6 mt-10">
      <Link
        to={promo.href}
        className="flex flex-col justify-between gap-4 rounded-panel bg-limon p-7 text-tinta hover:brightness-[.97] md:flex-row md:items-center md:p-10"
      >
        <div>
          <h2 className="landing-title text-3xl md:text-4xl">{promo.title}</h2>
          <p className="mt-2 max-w-2xl text-lg">{promo.text}</p>
        </div>
        <p className="shrink-0 rounded-full bg-tinta px-5 py-2.5 font-bold text-white">
          Hasta el {formatDate(promo.endsAt)}
        </p>
      </Link>
    </section>
  )
}

/**
 * Frase e ingredientes por objetivo. El panel solo guarda el nombre del objetivo; si el administrador crea
 * uno nuevo, se muestra con el texto genérico.
 */
const GOAL_COPY: Record<string, { copy: string; chips: string[] }> = {
  energia: {
    copy: 'Multivitamínicos y complejo B para quienes quieren cubrir lo básico con una sola dosis.',
    chips: ['Multivitamínico', 'Complejo B', 'Hierro'],
  },
  descanso: {
    copy: 'Melatonina, magnesio y ashwagandha en gomitas para cerrar el día con calma.',
    chips: ['Melatonina', 'Magnesio', 'Ashwagandha'],
  },
  defensas: {
    copy: 'Gomitas y cápsulas con vitamina C, zinc y saúco para sumar a tu rutina de todos los días.',
    chips: ['Vitamina C', 'Zinc', 'Saúco'],
  },
  'rendimiento-deportivo': {
    copy: 'Proteína, creatina y electrolitos para acompañar tus entrenamientos.',
    chips: ['Proteína', 'Creatina', 'Electrolitos'],
  },
  'piel-y-cabello': {
    copy: 'Biotina, colágeno y vitaminas en presentaciones fáciles de llevar.',
    chips: ['Biotina', 'Colágeno', 'Vitamina E'],
  },
  'control-de-peso': {
    copy: 'Fibra, vinagre de manzana y opciones para acompañar una alimentación balanceada.',
    chips: ['Fibra', 'Vinagre de manzana', 'Té verde'],
  },
}
const GENERIC_COPY = {
  copy: 'Productos originales seleccionados para este objetivo. Escríbenos si quieres ayuda para elegir.',
  chips: [] as string[],
}

const pad2 = (x: number) => String(x).padStart(2, '0')
const inkOf = (hue: string) => `color-mix(in oklab, ${hue} 72%, black)`
const softOf = (hue: string) => `color-mix(in oklab, ${hue} 16%, white)`

/**
 * "¿Qué necesita tu cuerpo hoy?": continúa el hero sobre el lila de su ola. El objetivo activo muestra su
 * frasco sobre un círculo de su color; las tarjetas de la derecha son los siguientes y avanzan solas.
 */
function GoalsCarousel() {
  const goals = useGoals()
  const list = goals.data ?? []
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(true)
  const [paused, setPaused] = useState(false)
  const n = list.length

  // Un producto y el total por objetivo, para la foto y el "Ver productos (N)".
  const perGoal = useQueries({
    queries: list.map((g) => ({
      queryKey: ['products', 'home', 'goal', g.slug],
      queryFn: () => catalogApi.products({ objetivo: g.slug, limite: 6 }),
    })),
  })

  useEffect(() => {
    if (!auto || paused || n < 2) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = window.setInterval(() => setI((x) => (x + 1) % n), 6000)
    return () => window.clearInterval(t)
  }, [auto, paused, n])

  if (!n) return <div className="h-[40rem] animate-pulse rounded-b-hero" style={{ backgroundColor: LILA }} />

  const go = (k: number) => {
    setAuto(false)
    setI((k + n) % n)
  }
  const at = i % n
  const g = list[at]
  const hue = goalDeep(g.slug)
  const ink = inkOf(hue)
  const text = GOAL_COPY[g.slug] ?? GENERIC_COPY
  const pick = (k: number): Product | undefined => {
    const items = perGoal[k]?.data?.items ?? []
    return items.find((p) => p.images[0]) ?? items[0]
  }
  const count = perGoal[at]?.data?.total
  const product = pick(at)
  const next = Array.from({ length: Math.min(n - 1, 4) }, (_, k) => (at + k + 1) % n)

  return (
    <section
      id="objetivos"
      aria-roledescription="carrusel"
      aria-labelledby="objetivos-t"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative overflow-hidden rounded-b-hero px-5 pb-10 pt-6 text-tinta md:px-8 md:pb-14"
      style={{ backgroundColor: LILA }}
    >
      <div className="mx-auto max-w-[1340px]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t-[1.5px] border-tinta/10 pt-8">
          <h2 id="objetivos-t" className="landing-title text-3xl md:text-[2.75rem]">
            ¿Qué necesita tu cuerpo hoy?
          </h2>
          <Link
            to="/tienda"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-full border-2 border-tinta py-2.5 pl-5 pr-2.5 font-bold text-tinta hover:bg-tinta hover:text-white"
          >
            Nuestras categorías
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-tinta text-white">
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </span>
          </Link>
        </div>

        <div className="mt-8 grid items-center gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)_minmax(0,1.15fr)] xl:gap-10">
          {/* Texto del objetivo activo */}
          <div key={g.id} className="animate-fade-in" aria-live="polite">
            <p className="flex items-center gap-3 text-sm font-bold tracking-[.12em]" style={{ color: ink }}>
              <span className="h-[3px] w-8 rounded-full" style={{ backgroundColor: hue }} aria-hidden />
              OBJETIVO {pad2(at + 1)}
            </p>
            <h3
              className="mt-3 text-5xl font-black leading-[.92] md:text-[4rem]"
              style={{ color: ink, fontStretch: '116%', letterSpacing: '-0.03em' }}
            >
              {g.name}
            </h3>
            <p className="mt-4 max-w-[42ch] text-[17px] leading-relaxed text-tinta-soft">{text.copy}</p>
            {text.chips.length > 0 && (
              <ul aria-label="Ingredientes" className="mt-4 flex flex-wrap gap-2">
                {text.chips.map((c) => (
                  <li
                    key={c}
                    className="rounded-full bg-white px-3.5 py-1.5 text-sm font-bold"
                    style={{ color: ink }}
                  >
                    {c}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to={`/tienda?objetivo=${g.slug}`}
                className="inline-flex h-[50px] items-center gap-2 rounded-full px-6 font-bold text-white hover:brightness-110"
                style={{ backgroundColor: hue }}
              >
                Ver productos
                {count !== undefined && <span className="font-medium opacity-85">({count})</span>}
              </Link>
              <a
                href="#pedido"
                className="inline-flex h-[50px] items-center rounded-full border-2 border-tinta px-5 font-bold text-tinta hover:bg-tinta hover:text-white"
              >
                Te ayudamos a elegir
              </a>
            </div>
          </div>

          {/* Frasco sobre el círculo del color del objetivo */}
          <div className="relative mx-auto aspect-square w-64 md:w-80" aria-hidden>
            <div
              className="absolute inset-0 rounded-full transition-colors duration-700"
              style={{ backgroundColor: hue }}
            />
            <div className="absolute inset-[6%] rounded-full border-2 border-dashed border-white/55" />
            {product && (
              <div className="absolute inset-x-0 -top-[4%] bottom-[4%] flex justify-center">
                <Bottle
                  key={product.id}
                  product={product}
                  className="landing-bottle h-full animate-rise-in drop-shadow-[0_26px_26px_rgba(42,31,51,.3)]"
                />
              </div>
            )}
          </div>

          {/* Siguientes objetivos y controles */}
          <div className="min-w-0">
            <ul className="scroll-x -mx-1 flex gap-4 px-1 pb-2" aria-label="Otros objetivos">
              {next.map((k) => {
                const x = list[k]
                const h = goalDeep(x.slug)
                const p = pick(k)
                return (
                  <li key={x.id} className="shrink-0 animate-fade-in">
                    <button
                      type="button"
                      onClick={() => go(k)}
                      aria-label={`Ver objetivo ${x.name}`}
                      className="group relative flex h-[270px] w-[170px] flex-col overflow-hidden rounded-3xl bg-white p-2 text-left shadow-[0_10px_24px_rgba(42,31,51,.10)] transition-transform duration-300 hover:-translate-y-1.5"
                    >
                      <span
                        className="flex h-[165px] w-full items-center justify-center rounded-[18px]"
                        style={{ backgroundColor: softOf(h) }}
                      >
                        {p && (
                          <Bottle
                            product={p}
                            className="h-[140px] transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105"
                          />
                        )}
                      </span>
                      <span className="mt-auto flex flex-col gap-1 px-2 pb-2">
                        <span className="text-xs font-bold tracking-[.1em]" style={{ color: inkOf(h) }}>
                          OBJETIVO {pad2(k + 1)}
                        </span>
                        <span
                          className="text-xl font-black leading-none text-tinta"
                          style={{ fontStretch: '115%', letterSpacing: '-0.02em' }}
                        >
                          {x.name}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            {n > 1 && (
              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => go(at - 1)}
                  aria-label="Objetivo anterior"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-tinta hover:bg-tinta hover:text-white"
                >
                  <ChevronLeft className="h-[18px] w-[18px]" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => go(at + 1)}
                  aria-label="Objetivo siguiente"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-tinta text-white hover:bg-tinta-soft"
                >
                  <ChevronRight className="h-[18px] w-[18px]" aria-hidden />
                </button>
                <div className="ml-2 h-[3px] flex-1 rounded-full bg-tinta/15" aria-hidden>
                  <div
                    className="h-full rounded-full bg-tinta transition-[width] duration-700"
                    style={{ width: `${((at + 1) / n) * 100}%` }}
                  />
                </div>
                <p className="landing-price num min-w-[88px] text-right text-[2rem] leading-none">
                  {pad2(at + 1)}
                  <span className="text-base font-semibold text-tinta-soft"> / {pad2(n)}</span>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Categories() {
  const cats = useCategories()
  if (!cats.data?.length) return null
  return (
    <Band tone={CREMA} aria-labelledby="categorias-t">
      <SectionHead id="categorias-t" title="Categorías" />
      <ul className="flex flex-wrap gap-3">
        {cats.data.map((c) => {
          const d = categoryDose(c.slug)
          return (
            <li key={c.id}>
              <Link
                to={`/tienda/${c.slug}`}
                style={doseVars(d)}
                className="group flex items-center gap-3 rounded-full border-[1.5px] border-transparent bg-white py-2 pl-2 pr-6 text-tinta shadow-[0_2px_0_rgba(42,31,51,.06)] hover:border-tinta"
              >
                <span className="dose-soft flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full">
                  {c.image ? (
                    <img src={c.image} alt="" className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <ProductArt name="" brand="" categorySlug={c.slug} dose={d} className="h-[80%] w-[80%]" />
                  )}
                </span>
                <span className="text-lg font-bold">{c.name}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </Band>
  )
}

function RowSkeleton({ tall }: { tall?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} className={cn('rounded-panel', tall ? 'h-[30rem]' : 'h-[24rem]')} />
      ))}
    </div>
  )
}

/** "Los más pedidos": el frasco sobre un halo de su color y una píldora con el nombre. */
function BestSellers({ joined }: { joined: boolean }) {
  const goalName = useGoalName()
  const q = useQuery({
    queryKey: ['products', 'home', 'mas-vendidos'],
    queryFn: () => homeProducts('mas-vendidos', 4),
  })
  return (
    <Band
      tone={VERDE}
      dark
      round={joined ? 'top' : 'all'}
      wave={joined ? { fill: MENTA } : undefined}
      aria-labelledby="mas-pedidos-t"
    >
      <SectionHead
        id="mas-pedidos-t"
        title="Los más pedidos"
        action={<SeeAll to="/tienda?orden=mas-vendidos" dark />}
      />
      {q.data ? (
        <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {q.data.items.map((p) => {
            const hue = productDeep(p)
            return (
              <li key={p.id} className="flex flex-col items-center gap-5 text-center">
                <div
                  className="flex h-72 w-full items-center justify-center"
                  style={{
                    background: `radial-gradient(closest-side, color-mix(in oklab, ${hue} 45%, white), transparent)`,
                  }}
                >
                  <Bottle product={p} className="landing-bottle h-60" />
                </div>
                <Link
                  to={`/producto/${p.slug}`}
                  className="flex max-w-full items-center gap-3 rounded-full py-2.5 pl-6 pr-2.5 text-[17px] font-bold text-white ring-2 ring-white/80 hover:brightness-110"
                  style={{ backgroundColor: hue }}
                >
                  <span className="line-clamp-1">{p.name}</span>
                  <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-current">
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </Link>
                <p className="-mt-2 text-[15px] text-[#E4DAEC]">
                  {[goalName(p) && `Para ${goalName(p)!.toLowerCase()}`, priceLabel(p)]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </li>
            )
          })}
        </ul>
      ) : (
        <RowSkeleton />
      )}
    </Band>
  )
}

/** Tarjeta de "Novedades": mismos datos que la tarjeta del catálogo, con el estilo de la landing. */
function NewArrivalCard({ product }: { product: Product }) {
  const addToCart = useAddToCart()
  const goalName = useGoalName()
  const fav = useWishlist((s) => s.ids.includes(product.id))
  const toggleFav = useWishlist((s) => s.toggle)
  const variant = product.variants.find((v) => v.stock > 0) ?? product.variants[0]
  const soldOut = !inStock(product)
  const many = product.variants.length > 1
  const hue = productDeep(product)
  const soft = `color-mix(in oklab, ${hue} 15%, white)`
  const ink = `color-mix(in oklab, ${hue} 72%, black)`
  const href = `/producto/${product.slug}`
  const goal = goalName(product)

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_6px_0_rgba(90,67,0,.12)]">
      <div
        className="relative m-2.5 flex h-[250px] items-center justify-center rounded-[22px]"
        style={{ backgroundColor: soft }}
      >
        <span className="absolute left-3 top-3 rounded-full bg-tinta px-3 py-1 text-xs font-bold tracking-wide text-white">
          {soldOut ? 'AGOTADO' : 'NUEVO'}
        </span>
        <button
          type="button"
          onClick={() => toggleFav(product.id)}
          aria-pressed={fav}
          aria-label={fav ? `Quitar ${product.name} de favoritos` : `Guardar ${product.name} en favoritos`}
          className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-tinta"
        >
          <Heart className={cn('h-[18px] w-[18px]', fav && 'fill-[#C2366F] text-[#C2366F]')} aria-hidden />
        </button>
        <Bottle
          product={product}
          className={cn(
            'landing-bottle h-[200px] drop-shadow-[0_16px_16px_rgba(42,31,51,.22)]',
            soldOut && 'opacity-70',
          )}
        />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-5 pb-5 pt-2">
        <p className="text-xs font-bold uppercase tracking-[.08em] text-tinta-muted">{product.brand}</p>
        <h3 className="line-clamp-2 text-[19px] font-bold leading-tight tracking-normal">
          <Link to={href} className="text-tinta after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        <p className="text-sm text-tinta-soft">
          {many ? `${product.variants.length} presentaciones` : variantLabel(variant)}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <p className="num landing-price text-[26px]">
            <span className="sr-only">Precio: </span>
            {priceLabel(product)}
          </p>
          {goal && (
            <span
              className="rounded-full px-3 py-1 text-[13px] font-bold"
              style={{ backgroundColor: soft, color: ink }}
            >
              {goal}
            </span>
          )}
        </div>
        <p className={cn('text-[13px] font-semibold', soldOut ? 'text-alerta' : 'text-[#1F5C39]')}>
          {soldOut ? 'Sin stock por ahora' : 'Disponible'}
        </p>
        <div className="mt-auto pt-3">
          {many || soldOut ? (
            <Link
              to={href}
              className="relative z-10 flex h-12 w-full items-center justify-center rounded-full border-2 font-bold"
              style={{ borderColor: hue, color: ink }}
            >
              {soldOut ? 'Ver producto' : 'Elegir presentación'}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product, variant, 1)}
              aria-label={`Agregar ${product.name} al carrito`}
              className="relative z-10 flex h-12 w-full items-center justify-center gap-2 rounded-full font-bold text-white hover:brightness-110"
              style={{ backgroundColor: hue }}
            >
              <ShoppingBag className="h-[18px] w-[18px]" aria-hidden />
              Agregar al carrito
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

function NewArrivals({ joined }: { joined: boolean }) {
  const q = useQuery({
    queryKey: ['products', 'home', 'novedades'],
    queryFn: () => homeProducts('novedades', 4),
  })
  return (
    <Band
      tone={MENTA}
      round={joined ? 'bottom' : 'all'}
      attached={joined}
      id="novedades"
      aria-labelledby="novedades-t"
    >
      <SectionHead
        id="novedades-t"
        title="Novedades"
        kicker="Recién llegados"
        action={<SeeAll to="/tienda?orden=novedades" />}
      />
      {q.data ? (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {q.data.items.map((p) => (
            <li key={p.id} className="flex">
              <NewArrivalCard product={p} />
            </li>
          ))}
        </ul>
      ) : (
        <RowSkeleton tall />
      )}
    </Band>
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
const STEP_COLORS = ['#6A3FB5', '#C2366F', '#2E7D4F']

function HowItWorks() {
  const { settings } = useSettings()
  return (
    <DoseLabel
      title="Cómo funciona"
      subtitle="Porción: un pedido · Envases por pedido: los que quieras"
      className="mx-auto w-full max-w-md text-bosque shadow-[8px_8px_0_#17578B]"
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

function HowToBuy({ joined }: { joined: boolean }) {
  return (
    <Band
      tone={AZUL}
      dark
      round={joined ? 'top' : 'all'}
      wave={joined ? { fill: CELESTE } : undefined}
      aria-labelledby="como-t"
    >
      <SectionHead id="como-t" title="Cómo comprar" />
      <div className="grid items-start gap-10 lg:grid-cols-[1.4fr_1fr]">
        <ol className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-5 rounded-3xl bg-white p-5 text-tinta md:p-6">
              <span
                className="num flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-2xl font-black text-white"
                style={{ backgroundColor: STEP_COLORS[i] }}
                aria-hidden
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-2xl">{s.title}</h3>
                <p className="mt-1 text-tinta-soft">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <HowItWorks />
      </div>
    </Band>
  )
}

/** "Arma tu pedido": quien no sabe qué elegir escribe lo que busca y se abre WhatsApp con el mensaje listo. */
function OrderRequest() {
  const { settings } = useSettings()
  const featured = useQuery({
    queryKey: ['products', 'home', 'destacados'],
    queryFn: () => homeProducts('destacados', 5),
  })
  const pic = featured.data?.items.find((p) => p.images[0]) ?? featured.data?.items[0]
  const form = useRef<HTMLFormElement>(null)

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get('nombre') ?? '').trim()
    const phone = String(data.get('celular') ?? '').trim()
    const need = String(data.get('necesidad') ?? '').trim()
    const text = [
      `Hola Healthy Dose${name ? `, soy ${name}` : ''}.`,
      need ? `Estoy buscando: ${need}` : 'Quiero armar un pedido.',
      phone ? `Mi WhatsApp: ${phone}` : '',
    ]
      .filter(Boolean)
      .join('\n')
    window.open(waLink(text, settings.whatsapp), '_blank', 'noopener,noreferrer')
    form.current?.reset()
  }

  const field =
    'rounded-2xl border-0 bg-white px-[18px] py-3.5 text-base font-normal text-tinta focus-visible:ring-2 focus-visible:ring-rosa-ink'

  return (
    <section
      id="pedido"
      aria-labelledby="pedido-t"
      className="relative mx-2 mt-16 flex flex-wrap items-center justify-center gap-10 overflow-hidden rounded-t-hero bg-rosa px-6 pb-[170px] pt-14 md:mx-4 md:mt-24 md:px-8 md:pb-[210px]"
    >
      <div className="relative z-[1] flex max-w-[340px] flex-[1_1_280px] flex-col gap-3.5 text-rosa-ink">
        <h2 id="pedido-t" className="landing-title text-[2.5rem]">
          Arma tu pedido
        </h2>
        <p className="text-[17px] leading-relaxed">
          Cuéntanos qué buscas. Te respondemos por WhatsApp con disponibilidad, precio y envío.
        </p>
      </div>
      {pic && (
        <Bottle
          product={pic}
          className="landing-bottle relative z-[1] hidden h-[300px] shrink-0 drop-shadow-[0_24px_24px_rgba(74,22,48,.3)] md:block"
        />
      )}
      <form
        ref={form}
        onSubmit={submit}
        className="relative z-[1] flex max-w-[380px] flex-[1_1_300px] flex-col gap-3"
      >
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-rosa-ink">
          Nombre
          <input name="nombre" type="text" autoComplete="name" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-rosa-ink">
          WhatsApp
          <input name="celular" type="tel" autoComplete="tel" inputMode="tel" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-rosa-ink">
          Qué necesitas
          <textarea name="necesidad" rows={3} required className={cn(field, 'resize-y')} />
        </label>
        <button
          type="submit"
          className="h-14 self-start rounded-full bg-rosa-ink px-7 font-bold text-white hover:brightness-125"
        >
          Enviar por WhatsApp
        </button>
      </form>
      <Wave fill={TINTA} flip />
    </section>
  )
}

function Reviews() {
  const reviews = useQuery({ queryKey: ['reviews', 'home'], queryFn: () => storeApi.reviews(undefined, 6) })
  if (!reviews.data?.length) return null
  return (
    <Band tone={DURAZNO} aria-labelledby="resenas-t">
      <SectionHead id="resenas-t" title="Reseñas de pedidos entregados" />
      <ul className="grid gap-5 md:grid-cols-3">
        {reviews.data.map((r) => (
          <li key={r.id} className="rounded-3xl bg-white p-6 text-tinta">
            <p className="flex gap-0.5" aria-label={`${r.rating} de 5 estrellas`}>
              {[1, 2, 3, 4, 5].map((k) => (
                <Star
                  key={k}
                  className={
                    k <= r.rating ? 'h-4 w-4 fill-[#F2B705] text-[#F2B705]' : 'h-4 w-4 text-tinta/25'
                  }
                  aria-hidden
                />
              ))}
            </p>
            <p className="mt-3 text-[17px] leading-relaxed">{r.text}</p>
            <p className="mt-3 text-sm text-tinta-soft">
              {r.name}, {r.city} · compró {r.productName}
            </p>
          </li>
        ))}
      </ul>
    </Band>
  )
}

function Faqs({ joined }: { joined: boolean }) {
  const content = useContent()
  const { settings } = useSettings()
  if (!content.data?.faqs.length) return null
  return (
    <Band
      tone={CELESTE}
      round={joined ? 'bottom' : 'all'}
      attached={joined}
      aria-labelledby="faq-t"
      className="grid items-start gap-10 lg:grid-cols-[1fr_1.6fr]"
    >
      <div className="flex flex-col gap-4">
        <h2 id="faq-t" className="landing-title">
          Preguntas frecuentes
        </h2>
        <p className="max-w-[34ch] text-lg leading-relaxed">
          ¿Tienes otra duda? Escríbenos y te respondemos por WhatsApp.
        </p>
        <a
          href={waLink('Hola Healthy Dose, tengo una pregunta.', settings.whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center self-start rounded-full bg-tinta px-6 font-bold text-white hover:bg-tinta-soft"
        >
          Escríbenos
        </a>
      </div>
      <div className="landing-faq">
        <Accordion items={content.data.faqs.map((f) => ({ q: f.q, a: f.a }))} />
      </div>
    </Band>
  )
}

export default function HomePage() {
  const content = useContent()
  const sections = content.data?.sections
  const best = sections?.bestSellers !== false
  const fresh = sections?.newArrivals !== false
  const faqs = !!content.data?.faqs.length
  return (
    <div className="landing text-tinta">
      <Seo
        description="Productos de bienestar con envío a todo Colombia. Arma tu pedido y envíalo por WhatsApp."
        path="/"
      />
      <Hero showGoals={sections?.goals !== false} />
      <Promo />
      <Categories />
      {best && <BestSellers joined={fresh} />}
      {fresh && <NewArrivals joined={best} />}
      <HowToBuy joined={faqs} />
      <Faqs joined />
      {sections?.reviews !== false && <Reviews />}
      <OrderRequest />
    </div>
  )
}
