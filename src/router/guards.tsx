import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { PageLoader } from '@/components/ui/feedback'
import { useAuth } from '@/store/auth'
import type { Role } from '@/types'

export function ProtectedRoute({ children, roles }: { children: ReactNode; roles?: Role[] }) {
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <PageLoader label="Verificando tu sesión…" />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return children
}

/** ADMIN y VENDEDOR entran al panel; cada pantalla limita lo que el vendedor puede cambiar. */
export const AdminRoute = ({ children }: { children: ReactNode }) => (
  <ProtectedRoute roles={['ADMIN', 'VENDEDOR']}>{children}</ProtectedRoute>
)

/** Pantallas solo para el administrador: el vendedor vuelve al resumen. */
export function AdminOnly({ children }: { children: ReactNode }) {
  const role = useAuth((s) => s.user?.role)
  return role === 'ADMIN' ? children : <Navigate to="/admin" replace />
}
