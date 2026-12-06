import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import EmbeddedPostgres from 'embedded-postgres';

const PORT = 54331;

/** PostgreSQL embebido y desechable para las pruebas: migraciones reales, sin Docker. */
export default async function setup() {
  const dir = mkdtempSync(join(tmpdir(), 'hd-test-'));
  const pg = new EmbeddedPostgres({
    databaseDir: join(dir, 'pg'),
    user: 'healthy',
    password: 'healthy',
    port: PORT,
    persistent: false,
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
  });
  await pg.initialise();
  await pg.start();
  await pg.createDatabase('healthydose_test');

  const databaseUrl = `postgresql://healthy:healthy@localhost:${PORT}/healthydose_test`;
  const migrate = spawnSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'deploy'], {
    env: { ...process.env, DATABASE_URL: databaseUrl },
    encoding: 'utf8',
  });
  if (migrate.status !== 0) {
    await pg.stop();
    throw new Error(`prisma migrate deploy falló:\n${migrate.stdout}\n${migrate.stderr}`);
  }

  Object.assign(process.env, {
    NODE_ENV: 'test',
    DATABASE_URL: databaseUrl,
    JWT_ACCESS_SECRET: randomBytes(48).toString('base64url'),
    COOKIE_SECURE: 'false',
    CORS_ORIGINS: 'http://localhost:5173',
    LOGIN_RATE_LIMIT_PER_MIN: '1000',
    SEED_DEMO_DATA: 'true',
    SEED_DEMO_PASSWORD: 'demo1234',
    DEMO_MODE: 'true',
  });

  return async () => {
    await pg.stop();
    rmSync(dir, { recursive: true, force: true });
  };
}
