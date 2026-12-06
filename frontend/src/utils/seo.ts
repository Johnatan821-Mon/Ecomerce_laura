import type { Product } from '../types/index.ts'

/** Datos estructurados `Product` de schema.org. Lo usan la ficha y el prerender del build. */
export function productJsonLd(p: Product, siteUrl: string) {
  const prices = p.variants.map((v) => v.price)
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    brand: { '@type': 'Brand', name: p.brand },
    sku: p.variants[0]?.sku,
    description: p.seoDescription || p.description,
    image: p.images,
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'COP',
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: p.variants.length,
      availability: p.variants.some((v) => v.stock > 0)
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: `${siteUrl}/producto/${p.slug}`,
    },
  }
}

export const productTitle = (p: Product) => p.seoTitle || `${p.name} ${p.brand}`
export const productDescription = (p: Product) =>
  p.seoDescription || `${p.name} de ${p.brand}. Envío a todo Colombia, pedido por WhatsApp.`
