// PostgreSQL local para desarrollo, sin Docker ni instalaciones: `npm run db:dev`.
// Deja la base en .data/pg y escucha en el puerto 54330. Ctrl+C para detenerla.
import { existsSync } from 'node:fs';
import EmbeddedPostgres from 'embedded-postgres';

const port = Number(process.env.DEV_DB_PORT ?? 54330);
const databaseDir = process.env.DEV_DB_DIR ?? '.data/pg';
const pg = new EmbeddedPostgres({
  databaseDir,
  user: 'healthy',
  password: 'healthy',
  port,
  persistent: true,
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
});

if (!existsSync(`${databaseDir}/PG_VERSION`)) {
  await pg.initialise();
}
await pg.start();
try {
  await pg.createDatabase('healthydose');
} catch {
  // ya existe
}
console.log(`DATABASE_URL=postgresql://healthy:healthy@localhost:${port}/healthydose`);
console.log('PostgreSQL listo. Ctrl+C para detener.');

const stop = async () => {
  await pg.stop();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
