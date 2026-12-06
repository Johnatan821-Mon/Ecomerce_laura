import { defineConfig } from 'prisma/config';

// Prisma 7: la URL de la base vive aquí (no en schema.prisma).
// En Dokploy/Railway llega por variable de entorno; en local, de `npm run db:dev`.
// `prisma generate` (build) no se conecta, así que no debe exigir DATABASE_URL: si falta en tiempo de
// ejecución (`migrate deploy`), el marcador de abajo falla con un mensaje de host inexistente, y la
// propia API vuelve a validar la variable al arrancar.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    url: process.env.DATABASE_URL ?? 'postgresql://falta:falta@falta-DATABASE_URL:5432/falta',
  },
});
