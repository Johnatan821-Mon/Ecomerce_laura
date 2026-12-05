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
import { ProductGrid } from '@/features/catalog/ProductCard'
import { ProductImage } from '@/features/catalog/ProductImage'
import { useCategories, useContent, useGoals, useSettings } from '@/hooks/queries'
import { formatCOP } from '@/utils/format'
import { formatDate } from '@/utils/dates'
import './home.css'

function Block({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="container mt-20" aria-labelledby={title}>
      <div className="mb-6 flex items-end justify-between gap-4 border-b-4 border-bosque pb-3">
        <h2 id={title} className="text-3xl leading-none md:text-4xl">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

function Hero() {
  const navigate = useNavigate()
  const content = useContent()
  const { settings } = useSettings()
  const [q, setQ] = useState('')
  const banner = content.data?.banners[0]
  const submit = (e: FormEvent) => {
    e.preventDefault()
    navigate(q.trim() ? `/tienda?q=${encodeURIComponent(q.trim())}` : '/tienda')
  }

  return (
    <section className="container grid items-center gap-10 pb-6 pt-10 md:pt-16 lg:grid-cols-[1.15fr_1fr]">
      <div>
        {banner ? (
          <h1 className="text-5xl leading-[0.95] md:text-6xl xl:text-[5.5rem]">{banner.title}</h1>
        ) : (
          <Skeleton className="h-40" />
        )}
        <p className="prose-width mt-5 text-lg text-bosque/80">{banner?.text}</p>
        <form onSubmit={submit} role="search" className="mt-8 flex max-w-xl gap-2">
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
              placeholder="Busca proteína, magnesio, té…"
              className="h-14 w-full rounded-full border-2 border-bosque bg-white pl-12 pr-4 text-base placeholder:text-bosque/45"
            />
          </div>
          <Button type="submit" size="lg">
            Buscar
          </Button>
        </form>
        {banner && (
          <Link to={banner.ctaHref} className="link mt-5 inline-block">
            {banner.ctaLabel}
          </Link>
        )}
      </div>

      <DoseLabel
        title="Cómo funciona"
        subtitle="Porción: un pedido · Envases por pedido: los que quieras"
        className="hero-label mx-auto w-full max-w-md shadow-[8px_8px_0_#123D2D]"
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
    </section>
  )
}

function Promo() {
  const content = useContent()
  const promo = content.data?.promo
  if (!promo) return null
  return (
    <section className="container mt-14">
      <Link
        to={promo.href}
        className="flex flex-col justify-between gap-3 rounded-card bg-capsula p-6 hover:brightness-95 md:flex-row md:items-center md:p-8"
      >
        <div>
          <h2 className="text-3xl leading-none">{promo.title}</h2>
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
      <ul className="flex flex-wrap gap-3">
        {goals.data.map((g) => (
          <li key={g.id}>
            <Link
              to={`/tienda?objetivo=${g.slug}`}
              className="condensed block rounded-full border-2 border-bosque px-6 py-3 text-2xl font-extrabold hover:bg-bosque hover:text-white"
            >
              {g.name}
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
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {(cats.data ?? []).map((c) => (
          <li key={c.id}>
            <Link to={`/tienda/${c.slug}`} className="group block">
              <div className="aspect-[16/10] overflow-hidden rounded-card">
                <ProductImage src={c.image} alt={c.name} />
              </div>
              <p className="condensed mt-2 text-xl font-extrabold group-hover:underline md:text-2xl">
                {c.name}
              </p>
            </Link>
          </li>
        ))}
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
    queryFn: () => catalogApi.products({ orden, limite: 4, stock: true }),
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

function Reviews() {
  const reviews = useQuery({ queryKey: ['reviews', 'home'], queryFn: () => storeApi.reviews(undefined, 6) })
  if (!reviews.data?.length) return null
  return (
    <Block title="Reseñas de pedidos entregados">
      <ul className="grid gap-6 md:grid-cols-3">
        {reviews.data.map((r) => (
          <li key={r.id} className="border-t-2 border-bosque pt-4">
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
        <ol className="grid gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className="condensed num block text-6xl font-black leading-none text-cobalto" aria-hidden>
                {i + 1}
              </span>
              <h3 className="mt-2 text-2xl">{s.title}</h3>
              <p className="mt-1 text-bosque/80">{s.text}</p>
            </li>
          ))}
        </ol>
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
