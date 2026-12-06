import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';

/** Levanta la API completa (mismos guards, prefijo y siembra que en producción) sobre la base de prueba. */
export async function createApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication({ bodyParser: false });
  configureApp(app);
  await app.init();
  return app;
}

export const DEMO_PASSWORD = 'demo1234';
export const USERS = {
  admin: 'admin@healthydose.test',
  vendedor: 'vendedor@healthydose.test',
  cliente: 'cliente@healthydose.test',
} as const;

/** Inicia sesión y devuelve el encabezado Authorization listo para usar. */
export async function login(app: INestApplication, email: string, password = DEMO_PASSWORD) {
  const res = await request(app.getHttpServer()).post('/api/auth/login').send({ email, password }).expect(200);
  return { Authorization: `Bearer ${res.body.accessToken as string}` };
}
