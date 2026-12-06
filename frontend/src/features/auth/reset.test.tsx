import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HelmetProvider } from 'react-helmet-async'
import { MemoryRouter } from 'react-router-dom'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { authApi } from '@/api/auth'
import { db, resetDb } from '@/mocks/db'
import { server } from '@/mocks/server'
import { ResetPage } from './AuthPages'

const EMAIL = 'cliente@healthydose.test'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())
beforeEach(() => {
  resetDb()
  vi.spyOn(console, 'info').mockImplementation(() => {})
})

/** Abre la página como lo haría el enlace del correo: `/restablecer#token=…`. */
function openWith(hash: string) {
  window.history.replaceState(null, '', `/restablecer${hash}`)
  render(
    <HelmetProvider>
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ResetPage />
      </MemoryRouter>
    </HelmetProvider>,
  )
}

async function fill(password: string, confirm = password) {
  await userEvent.type(screen.getByLabelText('Contraseña nueva'), password)
  await userEvent.type(screen.getByLabelText('Repite la contraseña'), confirm)
  await userEvent.click(screen.getByRole('button', { name: 'Guardar contraseña' }))
}

describe('restablecer contraseña', () => {
  it('cambia la contraseña con el enlace y lo quita de la barra de direcciones', async () => {
    await authApi.forgot(EMAIL)
    const { token } = db.resetTokens![0]
    openWith(`#token=${token}`)
    expect(window.location.hash).toBe('')
    await fill('nueva1234')
    expect(await screen.findByText('Contraseña cambiada')).toBeInTheDocument()
    await expect(authApi.login(EMAIL, 'nueva1234')).resolves.toHaveProperty('accessToken')
  })

  it('no deja usar el mismo enlace dos veces', async () => {
    await authApi.forgot(EMAIL)
    const { token } = db.resetTokens![0]
    await authApi.reset(token, 'nueva1234')
    openWith(`#token=${token}`)
    await fill('otra12345')
    expect(await screen.findByText(/no es válido o ya venció/)).toBeInTheDocument()
  })

  it('valida que las contraseñas coincidan antes de enviar', async () => {
    openWith('#token=cualquiera')
    await fill('nueva1234', 'nueva12345')
    expect(await screen.findByText('Las contraseñas no coinciden.')).toBeInTheDocument()
  })

  it('sin token pide abrir el enlace completo', () => {
    openWith('')
    expect(screen.getByText('Falta el enlace')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Guardar contraseña' })).not.toBeInTheDocument()
  })
})
