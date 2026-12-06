import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { ENV, type Env } from './config/env.js';

async function bootstrap() {
  // bodyParser propio en configureApp: el límite depende de JSON_BODY_LIMIT_MB.
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  configureApp(app);
  const env = app.get<Env>(ENV);
  await app.listen(env.PORT, '0.0.0.0');
}

await bootstrap();
