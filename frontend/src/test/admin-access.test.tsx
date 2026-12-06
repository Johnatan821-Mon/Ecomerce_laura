import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AdminLayout } from '@/layouts/AdminLayout'
import { AdminOnly, AdminRoute } from '@/router/guards'
import { useAuth } from '@/store/auth'
import type { Role } from '@/types'

const as = (role: Role) =>
  useAuth.getState().setSession({
    accessToken: 't',
    user: { id: 'x', name: 'Persona de prueba', email: 'x@healthydose.test', role },
  })

function renderAt(path: string) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/" element={<p>Inicio de la tienda</p>} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route index element={<p>Resumen del panel</p>} />
            <Route path="pedidos" element={<p>Lista de pedidos</p>} />
            <Route
              path="configuracion"
              element={
                <AdminOnly>
                  <p>Formulario de configuración</p>
                </AdminOnly>
              }
            />
          </Route>
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeEach(() => useAuth.getState().clear())

describe('acceso al panel', () => {
  it('el vendedor ve solo sus secciones y vuelve al resumen desde Configuración', () => {
    as('VENDEDOR')
    renderAt('/admin/configuracion')
    expect(screen.getByText('Resumen del panel')).toBeInTheDocument()
    const nav = within(screen.getByRole('navigation', { name: 'Panel' }))
    expect(nav.getByRole('link', { name: 'Pedidos' })).toBeInTheDocument()
    expect(nav.queryByRole('link', { name: 'Configuración' })).not.toBeInTheDocument()
    expect(nav.queryByRole('link', { name: 'Usuarios' })).not.toBeInTheDocument()
  })

  it('el administrador entra a Configuración y ve todo el menú', () => {
    as('ADMIN')
    renderAt('/admin/configuracion')
    expect(screen.getByText('Formulario de configuración')).toBeInTheDocument()
    expect(within(screen.getByRole('navigation', { name: 'Panel' })).getAllByRole('link')).toHaveLength(12)
  })

  it('un cliente no entra al panel', () => {
    as('CLIENTE')
    renderAt('/admin/pedidos')
    expect(screen.getByText('Inicio de la tienda')).toBeInTheDocument()
  })
})
