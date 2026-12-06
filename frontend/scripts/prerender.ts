/**
 * Prerender de las fichas de producto (plan §2, SEO). Después de `vite build` escribe
 * `dist/producto/<slug>/index.html` con título, descripción, Open Graph, canonical y JSON-LD,
 * más un resumen en HTML que React reemplaza al cargar. También genera sitemap.xml y robots.txt.
 *
 * Datos: si existe PRERENDER_API_URL se leen del backend; si no, de los datos de ejemplo de MSW.
 * Se ejecuta con Node 24 (quita los tipos de TypeScript de forma nativa).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Category, Product } from '../src/types/index.ts'
import { catalogProducts, categories as seedCategories, seedProducts } from '../src/mocks/data.ts'
import { productDescription, productJsonLd, productTitle } from '../src/utils/seo.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const SITE_URL = (process.env.VITE_SITE_URL ?? '').replace(/\/$/, '')
const API = process.env.PRERENDER_API_URL
const STORE = 'Healthy Dose'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const cop = (n: number) => `$${n.toLocaleString('es-CO')}`

async function load(): Promise<{ products: Product[]; categories: Category[] }> {
  if (!API)
    return {
      products: [...seedProducts(), ...catalogProducts()].filter((p) => p.active),
      categories: seedCategories,
    }
  const [products, categories] = await Promise.all([
    fetch(`${API}/products?limite=10000`).then((r) => r.json() as Promise<{ items: Product[] }>),
    fetch(`${API}/categories`).then((r) => r.json() as Promise<Category[]>),
  ])
  return { products: products.items, categories }
}

function page(template: string, p: Product) {
  const title = `${productTitle(p)} · ${STORE}`
  const description = productDescription(p)
  const url = `${SITE_URL}/producto/${p.slug}`
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta data-rh="true" name="description" content="${esc(description)}" />`,
    SITE_URL && `<link data-rh="true" rel="canonical" href="${esc(url)}" />`,
    `<meta data-rh="true" property="og:title" content="${esc(title)}" />`,
    `<meta data-rh="true" property="og:description" content="${esc(description)}" />`,
    `<meta data-rh="true" property="og:type" content="product" />`,
    p.images[0] && `<meta data-rh="true" property="og:image" content="${esc(p.images[0])}" />`,
    `<script data-rh="true" type="application/ld+json">${JSON.stringify(productJsonLd(p, SITE_URL)).replace(/</g, '\\u003c')}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ')
  const min = Math.min(...p.variants.map((v) => v.price))
  const body = `<main><h1>${esc(p.name)}</h1><p>${esc(p.brand)}</p><p>Desde ${cop(min)}</p><p>${esc(p.description)}</p></main>`
  return (
    template
      .replace(/<title>[\s\S]*?<\/title>/, '')
      .replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
      // La imagen genérica de la tienda cede el lugar a la foto del producto, si la hay.
      .replace(p.images[0] ? /\s*<meta property="og:image(?::\w+)?" content="[^"]*" \/>/g : /$^/, '')
      .replace('</head>', `    ${head}\n  </head>`)
      .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  )
}

const { products, categories } = await load()
const template = readFileSync(join(dist, 'index.html'), 'utf8')
for (const p of products) {
  const dir = join(dist, 'producto', p.slug)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), page(template, p))
}

const urls = [
  '/',
  '/tienda',
  ...categories.map((c) => `/tienda/${c.slug}`),
  ...products.map((p) => `/producto/${p.slug}`),
]
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${esc(SITE_URL + u)}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
)
writeFileSync(
  join(dist, 'robots.txt'),
  `User-agent: *\nDisallow: /admin\nDisallow: /mi-cuenta\nDisallow: /pedido\nDisallow: /carrito\n${SITE_URL ? `Sitemap: ${SITE_URL}/sitemap.xml\n` : ''}`,
)
console.log(
  `Prerender: ${products.length} fichas, sitemap con ${urls.length} URLs${SITE_URL ? '' : ' (sin VITE_SITE_URL: URLs relativas)'}.`,
)
