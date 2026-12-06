import { Helmet } from 'react-helmet-async'
import { STORE_NAME } from '@/utils/constants'

const SITE_URL = import.meta.env.VITE_SITE_URL ?? ''

/** Metadatos SEO y Open Graph. Las fichas de producto además se prerenderizan en el build (fase 2). */
export function Seo({
  title,
  description,
  path,
  image,
  jsonLd,
  noindex,
}: {
  title?: string
  description?: string
  path?: string
  image?: string
  jsonLd?: object
  noindex?: boolean
}) {
  const full = title ? `${title} · ${STORE_NAME}` : `${STORE_NAME} · Tienda de bienestar`
  return (
    <Helmet>
      <title>{full}</title>
      {description && <meta name="description" content={description} />}
      {noindex && <meta name="robots" content="noindex" />}
      {path && SITE_URL && <link rel="canonical" href={`${SITE_URL}${path}`} />}
      <meta property="og:title" content={full} />
      {description && <meta property="og:description" content={description} />}
      <meta property="og:type" content={jsonLd ? 'product' : 'website'} />
      {image && <meta property="og:image" content={image} />}
      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  )
}
