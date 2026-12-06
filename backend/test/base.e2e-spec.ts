import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { SeedService } from '../src/seed/seed.service.js';
import { createApp } from './app.js';

describe('base: salud, siembra y restricciones', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await createApp();
    prisma = app.get(PrismaService);
  });
  afterAll(() => app.close());

  it('responde salud sin prefijo y comprueba la base', async () => {
    await request(app.getHttpServer()).get('/health').expect(200, { status: 'ok' });
    await request(app.getHttpServer()).get('/health/ready').expect(200, { status: 'ok', database: 'up' });
  });

  it('siembra los mismos datos de ejemplo del backend simulado, una sola vez', async () => {
    await app.get(SeedService).onApplicationBootstrap();
    // El panel crea productos en otras pruebas: se cuentan los de ejemplo (SKU HD-0xx).
    expect(await prisma.product.count({ where: { variants: { some: { sku: { startsWith: 'HD-0' } } } } })).toBe(31);
    expect(await prisma.category.count()).toBe(6);
    expect(await prisma.goal.count()).toBe(6);
    // Otras pruebas registran clientes en la misma base: se cuentan solo los usuarios de ejemplo.
    expect(await prisma.user.count({ where: { email: { endsWith: '@healthydose.test' } } })).toBe(3);
    expect(await prisma.order.count({ where: { number: { lte: 24 } } })).toBe(24);
    expect(await prisma.storeConfig.count()).toBe(2);
  });

  it('la secuencia de pedidos sigue después de los pedidos de ejemplo', async () => {
    const [{ next }] = await prisma.$queryRaw<{ next: bigint }[]>`
      SELECT nextval(pg_get_serial_sequence('orders', 'number')) AS next`;
    expect(Number(next)).toBeGreaterThan(24);
  });

  it('la base rechaza stock negativo aunque la aplicación se equivoque', async () => {
    const v = await prisma.variant.findFirstOrThrow({ where: { stock: { gt: 0 } } });
    await expect(prisma.variant.update({ where: { id: v.id }, data: { stock: -1 } })).rejects.toThrow();
  });
});
