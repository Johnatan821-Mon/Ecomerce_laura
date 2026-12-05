import { Link } from 'react-router-dom'
import { usePageTitle } from '@/hooks/usePageTitle'

/** Pantalla reservada para una fase posterior del plan. */
export function Pending({ title, phase }: { title: string; phase: number }) {
  usePageTitle(title)
  return (
    <div className="container py-16">
      <h1 className="page-title">{title}</h1>
      <p className="prose-width mt-3 text-lg text-bosque/75">
        Esta pantalla se construye en la fase {phase} del plan de trabajo.
      </p>
      <Link to="/sistema" className="link mt-6 inline-block">
        Ver el sistema de diseño
      </Link>
    </div>
  )
}

export function NotFound() {
  usePageTitle('Página no encontrada')
  return (
    <div className="container py-16">
      <h1 className="page-title">No encontramos esta página</h1>
      <p className="prose-width mt-3 text-lg text-bosque/75">
        Puede que el enlace haya cambiado. Busca en la tienda.
      </p>
      <Link to="/tienda" className="link mt-6 inline-block">
        Ir a la tienda
      </Link>
    </div>
  )
}
