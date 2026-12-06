import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { catalogApi } from '@/api/catalog'
import { Seo } from '@/components/Seo'
import { Button } from '@/components/ui/button'
import { Alert, EmptyState, Skeleton } from '@/components/ui/feedback'
import { Checkbox, Input, NativeSelect, Switch } from '@/components/ui/form'
import { Drawer } from '@/components/ui/overlay'
import { useCategories, useGoals } from '@/hooks/queries'
import { useDebounce } from '@/hooks/useDebounce'
import type { CatalogFacets } from '@/types'
import {
  parseCatalogParams,
  SORT_LABEL,
  toSearchParams,
  type CatalogParams,
  type SortKey,
} from '@/utils/catalog'
import { cn } from '@/utils/cn'
import { categoryDose, doseVars, goalDose } from '@/utils/dose'
import { formatCOP } from '@/utils/format'
import { NotFound } from '../content/Pending'
import { ProductGrid } from './ProductCard'

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-line py-4">
      <legend className="sr-only">{title}</legend>
      <p className="mb-2 text-lg font-black" aria-hidden>
        {title}
      </p>
      {children}
    </fieldset>
  )
}

function Filters({
  params,
  facets,
  update,
  category,
}: {
  params: CatalogParams
  facets?: CatalogFacets
  update: (p: Partial<CatalogParams>) => void
  category?: string
}) {
  const cats = useCategories()
  const goals = useGoals()
  const [min, setMin] = useState(params.min?.toString() ?? '')
  const [max, setMax] = useState(params.max?.toString() ?? '')
  const range = `${params.min ?? ''}-${params.max ?? ''}`
  const [prevRange, setPrevRange] = useState(range)
  if (range !== prevRange) {
    setPrevRange(range)
    setMin(params.min?.toString() ?? '')
    setMax(params.max?.toString() ?? '')
  }
  const keep = toSearchParams({ ...params, pagina: 1 }).toString()
  const qs = keep ? `?${keep}` : ''
  const pill = (active: boolean) =>
    cn(
      'block rounded-full px-3 py-1.5 text-left font-semibold',
      active ? 'bg-bosque text-white' : 'hover:bg-menta',
    )

  return (
    <div>
      <FilterGroup title="Categoría">
        <ul className="space-y-0.5">
          <li>
            <Link
              to={`/tienda${qs}`}
              className={pill(!category)}
              aria-current={!category ? 'page' : undefined}
            >
              Todas
            </Link>
          </li>
          {cats.data?.map((c) => (
            <li key={c.id}>
              <Link
                to={`/tienda/${c.slug}${qs}`}
                className={pill(category === c.slug)}
                aria-current={category === c.slug ? 'page' : undefined}
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </FilterGroup>

      <FilterGroup title="Objetivo">
        <div className="flex flex-wrap gap-1.5">
          {goals.data?.map((g) => {
            const on = params.objetivo === g.slug
            return (
              <button
                key={g.id}
                type="button"
                aria-pressed={on}
                onClick={() => update({ objetivo: on ? undefined : g.slug })}
                style={doseVars(goalDose(g.slug))}
                className={cn(
                  'flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-sm font-semibold',
                  on ? 'dose-fill border-transparent' : 'border-line hover:border-bosque',
                )}
              >
                {!on && <span className="dose-dot" aria-hidden />}
                {g.name}
              </button>
            )
          })}
        </div>
      </FilterGroup>

      {!!facets?.brands.length && (
        <FilterGroup title="Marca">
          <ul className="space-y-2">
            {facets.brands.map((b) => {
              const on = params.marcas.includes(b)
              const id = `marca-${b}`
              return (
                <li key={b} className="flex items-center gap-3">
                  <Checkbox
                    id={id}
                    checked={on}
                    onCheckedChange={(v) =>
                      update({
                        marcas: v === true ? [...params.marcas, b] : params.marcas.filter((x) => x !== b),
                      })
                    }
                  />
                  <label htmlFor={id}>{b}</label>
                </li>
              )
            })}
          </ul>
        </FilterGroup>
      )}

      <FilterGroup title="Precio">
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            const a = min ? Number(min) : undefined
            const b = max ? Number(max) : undefined
            update(a !== undefined && b !== undefined && a > b ? { min: b, max: a } : { min: a, max: b })
          }}
        >
          <label className="flex-1 text-sm">
            Desde
            <Input
              inputMode="numeric"
              value={min}
              onChange={(e) => setMin(e.target.value.replace(/\D/g, ''))}
              placeholder={facets ? String(facets.minPrice) : ''}
              className="mt-1 h-10"
            />
          </label>
          <label className="flex-1 text-sm">
            Hasta
            <Input
              inputMode="numeric"
              value={max}
              onChange={(e) => setMax(e.target.value.replace(/\D/g, ''))}
              placeholder={facets ? String(facets.maxPrice) : ''}
              className="mt-1 h-10"
            />
          </label>
          <Button type="submit" size="sm" variant="outline" className="h-10">
            Aplicar
          </Button>
        </form>
      </FilterGroup>

      <FilterGroup title="Disponibilidad">
        <label className="flex items-center gap-3">
          <Switch checked={params.stock} onCheckedChange={(v) => update({ stock: v })} />
          Solo productos con stock
        </label>
      </FilterGroup>
    </div>
  )
}

function Pagination({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
  if (pages <= 1) return null
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === pages || Math.abs(n - page) <= 1,
  )
  const btn = 'flex h-11 min-w-11 items-center justify-center rounded-full px-3 font-bold'
  return (
    <nav aria-label="Páginas" className="mt-12 flex flex-wrap items-center justify-center gap-1">
      {page > 1 && (
        <Link to={href(page - 1)} className={cn(btn, 'hover:bg-menta')}>
          Anterior
        </Link>
      )}
      {nums.map((n, i) => (
        <span key={n} className="flex items-center">
          {i > 0 && n - nums[i - 1] > 1 && (
            <span className="px-1" aria-hidden>
              …
            </span>
          )}
          <Link
            to={href(n)}
            aria-current={n === page ? 'page' : undefined}
            className={cn(btn, 'num', n === page ? 'bg-bosque text-white' : 'hover:bg-menta')}
          >
            {n}
          </Link>
        </span>
      ))}
      {page < pages && (
        <Link to={href(page + 1)} className={cn(btn, 'hover:bg-menta')}>
          Siguiente
        </Link>
      )}
    </nav>
  )
}

export default function CatalogPage() {
  const { categoria } = useParams()
  const [sp, setSp] = useSearchParams()
  const params = useMemo(() => parseCatalogParams(sp, categoria), [sp, categoria])
  const cats = useCategories()
  const goals = useGoals()
  const category = cats.data?.find((c) => c.slug === categoria)
  const [q, setQ] = useState(params.q)
  const debouncedQ = useDebounce(q, 350)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const update = (patch: Partial<CatalogParams>) =>
    setSp(toSearchParams({ ...params, ...patch, pagina: patch.pagina ?? 1 }), {
      replace: !('pagina' in patch),
    })

  const [prevQ, setPrevQ] = useState(params.q)
  if (params.q !== prevQ) {
    setPrevQ(params.q)
    setQ(params.q)
  }
  useEffect(() => {
    if (debouncedQ.trim() !== params.q) update({ q: debouncedQ.trim() })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQ])

  const list = useQuery({
    queryKey: ['products', 'catalog', params],
    queryFn: () => catalogApi.products(params),
    placeholderData: keepPreviousData,
  })

  if (categoria && cats.data && !category) return <NotFound />

  const goal = goals.data?.find((g) => g.slug === params.objetivo)
  const chips: { label: string; clear: Partial<CatalogParams> }[] = [
    ...(goal ? [{ label: goal.name, clear: { objetivo: undefined } }] : []),
    ...params.marcas.map((m) => ({ label: m, clear: { marcas: params.marcas.filter((x) => x !== m) } })),
    ...(params.min !== undefined
      ? [{ label: `Desde ${formatCOP(params.min)}`, clear: { min: undefined } }]
      : []),
    ...(params.max !== undefined
      ? [{ label: `Hasta ${formatCOP(params.max)}`, clear: { max: undefined } }]
      : []),
    ...(params.stock ? [{ label: 'Con stock', clear: { stock: false } }] : []),
    ...(params.q ? [{ label: `“${params.q}”`, clear: { q: '' } }] : []),
  ]
  const clearAll = () => setSp(new URLSearchParams())
  const title = category?.name ?? goal?.name ?? (params.q ? 'Resultados de búsqueda' : 'Tienda')
  // El encabezado toma el color del objetivo elegido o, si no hay, el de la categoría.
  const headerDose = goal ? goalDose(goal.slug) : category ? categoryDose(category.slug) : null
  const data = list.data
  const pages = data ? Math.ceil(data.total / data.pageSize) : 0
  const base = categoria ? `/tienda/${categoria}` : '/tienda'
  const pageHref = (n: number) => {
    const s = toSearchParams({ ...params, pagina: n }).toString()
    return s ? `${base}?${s}` : base
  }

  return (
    <div className="container py-10">
      <Seo
        title={title}
        description={
          category
            ? `${category.name} con envío a todo Colombia. Pide por WhatsApp.`
            : 'Todos los productos de bienestar de Healthy Dose.'
        }
        path={base}
        noindex={chips.length > 0}
      />
      <nav aria-label="Ruta" className="text-sm text-bosque/70">
        <Link to="/" className="hover:underline">
          Inicio
        </Link>
        {' / '}
        {category ? (
          <Link to="/tienda" className="hover:underline">
            Tienda
          </Link>
        ) : (
          'Tienda'
        )}
        {category && ` / ${category.name}`}
      </nav>
      {headerDose ? (
        <div className="panel dose-fill mt-3 px-6 py-8 md:px-10 md:py-12" style={doseVars(headerDose)}>
          <h1 className="wide text-4xl font-black leading-none md:text-6xl">{title}</h1>
          {goal && category && <p className="mt-2 text-lg font-semibold">Objetivo: {goal.name}</p>}
        </div>
      ) : (
        <h1 className="mt-2 text-5xl leading-none md:text-6xl">{title}</h1>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[16rem_1fr]">
        <aside aria-label="Filtros" className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2">
            <Filters params={params} facets={data?.facets} update={update} category={categoria} />
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <div role="search" className="relative min-w-60 flex-1">
              <label htmlFor="catalog-q" className="sr-only">
                Buscar en la tienda
              </label>
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-bosque/50"
                aria-hidden
              />
              <Input
                id="catalog-q"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Buscar por nombre o marca"
                className="rounded-full pl-12"
              />
            </div>
            <Button variant="outline" className="lg:hidden" onClick={() => setFiltersOpen(true)}>
              <SlidersHorizontal className="h-4 w-4" aria-hidden />
              Filtros{chips.length ? ` (${chips.length})` : ''}
            </Button>
            <label className="flex items-center gap-2">
              <span className="whitespace-nowrap text-sm font-semibold">Ordenar</span>
              <NativeSelect
                value={params.orden}
                onChange={(e) => update({ orden: e.target.value as SortKey })}
                className="w-56 rounded-full"
              >
                {Object.entries(SORT_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </NativeSelect>
            </label>
          </div>

          <div className="mt-4 flex min-h-8 flex-wrap items-center gap-2">
            <p aria-live="polite" className="mr-2 font-semibold">
              {data ? `${data.total} ${data.total === 1 ? 'producto' : 'productos'}` : 'Buscando…'}
            </p>
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => update(c.clear)}
                className="inline-flex items-center gap-1 rounded-full bg-menta px-3 py-1 text-sm font-semibold hover:bg-menta-dark"
                aria-label={`Quitar filtro ${c.label}`}
              >
                {c.label}
                <X className="h-3.5 w-3.5" aria-hidden />
              </button>
            ))}
            {chips.length > 1 && (
              <button type="button" onClick={clearAll} className="link text-sm">
                Quitar filtros
              </button>
            )}
          </div>

          <div
            className={cn(
              'mt-6 transition-opacity',
              list.isFetching && list.isPlaceholderData && 'opacity-60',
            )}
          >
            {list.isError ? (
              <Alert tone="error" title="No cargó el catálogo">
                Revisa tu conexión e intenta de nuevo.
              </Alert>
            ) : !data ? (
              <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
                {Array.from({ length: 8 }, (_, i) => (
                  <Skeleton key={i} className="aspect-[4/5]" />
                ))}
              </div>
            ) : data.items.length === 0 ? (
              <EmptyState
                icon={<PackageSearch className="h-6 w-6" />}
                title="No encontramos productos con estos filtros"
                action={
                  <div className="flex flex-wrap justify-center gap-2">
                    {chips.length > 0 && <Button onClick={clearAll}>Quitar filtros</Button>}
                    <Button asChild variant="outline">
                      <Link to="/tienda?orden=mas-vendidos">Ver los más vendidos</Link>
                    </Button>
                  </div>
                }
              >
                Prueba con otra palabra, revisa la ortografía o busca en todas las categorías.
              </EmptyState>
            ) : (
              <ProductGrid products={data.items} eagerFirst />
            )}
          </div>
          {data && <Pagination page={data.page} pages={pages} href={pageHref} />}
        </div>
      </div>

      <Drawer
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        title="Filtros"
        footer={
          <Button className="w-full" onClick={() => setFiltersOpen(false)}>
            Ver {data?.total ?? ''} productos
          </Button>
        }
      >
        <Filters params={params} facets={data?.facets} update={update} category={categoria} />
      </Drawer>
    </div>
  )
}
