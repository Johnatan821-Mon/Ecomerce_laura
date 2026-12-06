/// <reference types="vitest/config" />
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  // Con VITE_USE_MOCKS=false, /api va a la API real (backend/, `npm run start:dev`). Mismo origen que en
  // producción (Nginx hace lo mismo), así la cookie de sesión y el CORS se comportan igual.
  server: {
    proxy: { '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:3100' },
  },
  preview: {
    proxy: { '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:3100' },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('/msw/') || id.includes('@mswjs')) return 'mocks'
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'vendor'
          return undefined
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
