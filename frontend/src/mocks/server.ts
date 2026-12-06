import { setupServer } from 'msw/node'
import { handlers } from './handlers'

/** Servidor MSW para las pruebas de Vitest. */
export const server = setupServer(...handlers)
