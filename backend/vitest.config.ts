import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ['test/**/*.e2e-spec.ts', 'src/**/*.spec.ts'],
    // Levanta un PostgreSQL embebido, aplica las migraciones y fija las variables de entorno de prueba.
    globalSetup: ['./test/global-setup.ts'],
    testTimeout: 30_000,
    hookTimeout: 120_000,
    fileParallelism: false,
  },
});
