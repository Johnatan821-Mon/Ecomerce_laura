import type { CatalogFacets, Product, Variant } from '@/types'
import { normalize } from './format'

export type SortKey = 'destacados' | 'precio-asc' | 'precio-desc' | 'mas-vendidos' | 'novedades'

export const SORT_LABEL: Record<SortKey, string> = {
  destacados: 'Destacados',
  'mas-vendidos': 'Más vendidos',
  novedades: 'Novedades',
  'precio-asc': 'Precio: menor a mayor',
  'precio-desc': 'Precio: mayor a menor',
}

export interface CatalogParams {
  cat?: string
  objetivo?: string
  marcas: string[]
  min?: number
  max?: number
  stock: boolean
  orden: SortKey
  q: string
  pagina: number
}

const num = (v: string | null) => {
  if (!v) return undefined
  const n = Number(v)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

/** Lee los filtros de la URL (`?cat=&objetivo=&marca=&min=&max=&stock=&orden=&q=&pagina=`). */
export function parseCatalogParams(sp: URLSearchParams, categoryFromPath?: string): CatalogParams {
  const orden = sp.get('orden') as SortKey | null
  return {
    cat: categoryFromPath ?? sp.get('cat') ?? undefined,
    objetivo: sp.get('objetivo') ?? undefined,
    marcas: (sp.get('marca') ?? '').split(',').filter(Boolean),
    min: num(sp.get('min')),
    max: num(sp.get('max')),
    stock: sp.get('stock') === '1',
    orden: orden && orden in SORT_LABEL ? orden : 'destacados',
    q: sp.get('q') ?? '',
    pagina: Math.max(1, Math.floor(num(sp.get('pagina')) ?? 1)),
  }
}

/** Escribe solo los filtros con valor, para URLs cortas y compartibles. La categoría va en la ruta. */
export function toSearchParams(p: Partial<CatalogParams>): URLSearchParams {
  const sp = new URLSearchParams()
  if (p.objetivo) sp.set('objetivo', p.objetivo)
  if (p.marcas?.length) sp.set('marca', p.marcas.join(','))
  if (p.min !== undefined) sp.set('min', String(p.min))
  if (p.max !== undefined) sp.set('max', String(p.max))
  if (p.stock) sp.set('stock', '1')
  if (p.orden && p.orden !== 'destacados') sp.set('orden', p.orden)
  if (p.q) sp.set('q', p.q)
  if (p.pagina && p.pagina > 1) sp.set('pagina', String(p.pagina))
  return sp
}

export const minPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price))
export const inStock = (p: Product) => p.variants.some((v) => v.stock > 0)
export const variantLabel = (v: Pick<Variant, 'flavor' | 'size'>) =>
  [v.flavor, v.size].filter(Boolean).join(' · ')

/** Coincide si todas las palabras aparecen en nombre, marca o categoría, sin importar tildes. */
export function matchesQuery(p: Product, q: string) {
  const words = normalize(q).split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const hay = normalize(
    [p.name, p.brand, p.categorySlug.replace(/-/g, ' '), ...p.variants.map((v) => v.flavor ?? '')].join(' '),
  )
  return words.every((w) => hay.includes(w))
}

export function filterProducts(all: Product[], p: Omit<CatalogParams, 'pagina' | 'orden'>) {
  return all.filter(
    (x) =>
      x.active &&
      (!p.cat || x.categorySlug === p.cat) &&
      (!p.objetivo || x.goalSlugs.includes(p.objetivo)) &&
      (!p.marcas.length || p.marcas.includes(x.brand)) &&
      (p.min === undefined || minPrice(x) >= p.min) &&
      (p.max === undefined || minPrice(x) <= p.max) &&
      (!p.stock || inStock(x)) &&
      matchesQuery(x, p.q),
  )
}

export function sortProducts(list: Product[], orden: SortKey) {
  const s = [...list]
  const byStock = (a: Product, b: Product) => Number(inStock(b)) - Number(inStock(a))
  switch (orden) {
    case 'precio-asc':
      return s.sort((a, b) => minPrice(a) - minPrice(b))
    case 'precio-desc':
      return s.sort((a, b) => minPrice(b) - minPrice(a))
    case 'mas-vendidos':
      return s.sort((a, b) => b.soldCount - a.soldCount)
    case 'novedades':
      return s.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    default:
      return s.sort(
        (a, b) => byStock(a, b) || Number(b.featured) - Number(a.featured) || b.soldCount - a.soldCount,
      )
  }
}

export function facetsOf(list: Product[]): CatalogFacets {
  const prices = list.map(minPrice)
  return {
    brands: [...new Set(list.map((p) => p.brand))].sort((a, b) => a.localeCompare(b, 'es')),
    minPrice: prices.length ? Math.min(...prices) : 0,
    maxPrice: prices.length ? Math.max(...prices) : 0,
  }
}
