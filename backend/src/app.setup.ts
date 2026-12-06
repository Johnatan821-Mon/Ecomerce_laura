import type { INestApplication } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import { ENV, type Env } from './config/env.js';

/** Configuración común a `main.ts` y a las pruebas e2e (para que prueben lo mismo que corre en producción). */
export function configureApp(app: INestApplication): void {
  const env = app.get<Env>(ENV);
  const express = app as NestExpressApplication;

  // Detrás de Nginx: confiar en X-Forwarded-* para obtener la IP real (límite de intentos de ingreso).
  express.set('trust proxy', 1);
  express.useBodyParser('json', { limit: `${env.JSON_BODY_LIMIT_MB}mb` });
  app.use(helmet());
  // El frontend llama a /api/<ruta> (VITE_API_URL=/api): el contrato es el del backend simulado.
  app.setGlobalPrefix('api', { exclude: ['health', 'health/ready'] });
  app.enableCors({
    origin: env.CORS_ORIGINS,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  });
  app.enableShutdownHooks();
}
