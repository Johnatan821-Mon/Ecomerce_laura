import type { ReactNode } from 'react'
import { errorMessage } from '@/api/client'
import { Alert } from '@/components/ui/feedback'
import { usePageTitle } from '@/hooks/usePageTitle'

export function AdminHeader({
  title,
  intro,
  actions,
}: {
  title: string
  intro?: string
  actions?: ReactNode
}) {
  usePageTitle(`${title} · Panel`)
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-4 border-bosque pb-4">
      <div>
        <h1 className="text-4xl leading-none md:text-5xl">{title}</h1>
        {intro && <p className="prose-width mt-2 text-bosque/75">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  )
}

export function AdminSection({
  title,
  children,
  actions,
}: {
  title: string
  children: ReactNode
  actions?: ReactNode
}) {
  return (
    <section className="mb-10" aria-label={title}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  )
}

export const MutationError = ({ error }: { error: unknown }) =>
  error ? (
    <Alert tone="error" className="mb-4">
      {errorMessage(error)}
    </Alert>
  ) : null

export const ReadOnlyNote = () => (
  <Alert tone="info" className="mb-6">
    Tu rol de vendedor puede consultar esta sección. Los cambios los hace un administrador.
  </Alert>
)
