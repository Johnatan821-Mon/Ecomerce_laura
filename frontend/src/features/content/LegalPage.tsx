import { useQuery } from '@tanstack/react-query'
import { NavLink, useParams } from 'react-router-dom'
import { storeApi } from '@/api/catalog'
import { Seo } from '@/components/Seo'
import { PageLoader } from '@/components/ui/feedback'
import { useContent } from '@/hooks/queries'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/dates'
import { NotFound } from './Pending'

export default function LegalPage() {
  const { pagina = '' } = useParams()
  const content = useContent()
  const page = useQuery({ queryKey: ['legal', pagina], queryFn: () => storeApi.legal(pagina), retry: false })
  if (page.isPending) return <PageLoader />
  if (page.isError) return <NotFound />
  return (
    <div className="container grid gap-10 py-12 md:grid-cols-[16rem_1fr]">
      <Seo title={page.data.title} path={`/legal/${pagina}`} />
      <nav aria-label="Políticas" className="flex gap-2 overflow-x-auto md:flex-col">
        {content.data?.legal.map((l) => (
          <NavLink
            key={l.slug}
            to={`/legal/${l.slug}`}
            className={({ isActive }) =>
              cn(
                'whitespace-nowrap rounded-full px-4 py-2 font-semibold',
                isActive ? 'bg-bosque text-white' : 'hover:bg-menta',
              )
            }
          >
            {l.title}
          </NavLink>
        ))}
      </nav>
      <article className="prose-width">
        <h1 className="page-title">{page.data.title}</h1>
        <p className="mt-2 text-sm text-bosque/70">Actualizado el {formatDate(page.data.updatedAt)}</p>
        <div className="mt-6 space-y-4 whitespace-pre-line text-lg leading-relaxed">{page.data.body}</div>
      </article>
    </div>
  )
}
