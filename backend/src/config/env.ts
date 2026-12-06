import { z } from 'zod';

const bool = z
  .enum(['true', 'false'])
  .default('false')
  .transform((v) => v === 'true');

const list = z
  .string()
  .default('')
  .transform((v) =>
    v
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL es obligatoria'),
  DB_POOL_MAX: z.coerce.number().int().positive().default(5),

  // Sesión
  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET debe tener al menos 32 caracteres'),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  REFRESH_TTL_DAYS: z.coerce.number().int().positive().default(14),
  COOKIE_SECURE: bool,
  CORS_ORIGINS: list,
  LOGIN_RATE_LIMIT_PER_MIN: z.coerce.number().int().positive().default(10),

  /** Las fotos de producto viajan en base64 dentro del JSON mientras no haya almacenamiento de archivos. */
  JSON_BODY_LIMIT_MB: z.coerce.number().positive().default(15),

  // Administrador inicial y datos de ejemplo
  ADMIN_EMAIL: z.string().default(''),
  ADMIN_PASSWORD: z.string().default(''),
  ADMIN_NAME: z.string().default('Administrador'),
  SEED_DEMO_DATA: bool,
  SEED_DEMO_PASSWORD: z.string().default(''),
  /** Agrega los productos del catálogo de vitaminas (src/seed/catalogo-vitaminas.ts) que falten, por slug o SKU. */
  SEED_CATALOG: bool,

  /** Dirección pública de la tienda, para los enlaces de los correos (sin `/` final). */
  PUBLIC_WEB_URL: z.string().default('http://localhost:5173').transform((v) => v.replace(/\/+$/, '')),

  // Correo (SMTP genérico: sirve cualquier proveedor, p. ej. Brevo, Resend, Gmail de Workspace).
  // Sin SMTP_HOST los correos solo quedan registrados en `email_outbox` como SKIPPED.
  SMTP_HOST: z.string().default(''),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: bool,
  SMTP_USER: z.string().default(''),
  SMTP_PASSWORD: z.string().default(''),
  MAIL_FROM: z.string().default(''),
  /** Si tiene dominios, solo se envía a ellos (protege un entorno de demo de escribir a clientes reales). */
  MAIL_ALLOWED_DOMAINS: list,

  /** Sin correo configurado: el token de recuperación se escribe en el registro del servidor para poder probar el flujo. */
  DEMO_MODE: bool,
});

export type Env = z.infer<typeof schema>;

/** Token de inyección del objeto de configuración validado. */
export const ENV = Symbol('ENV');

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = schema.safeParse(source);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Configuración inválida: ${problems}`);
  }
  const env = parsed.data;
  if (env.NODE_ENV === 'production') {
    const problems: string[] = [];
    if (!env.COOKIE_SECURE) problems.push('COOKIE_SECURE debe ser true');
    if (env.CORS_ORIGINS.length === 0) problems.push('CORS_ORIGINS no puede estar vacía');
    if (env.CORS_ORIGINS.some((o) => o === '*' || !o.startsWith('https://')))
      problems.push('CORS_ORIGINS debe ser https y sin comodines');
    if (!env.PUBLIC_WEB_URL.startsWith('https://')) problems.push('PUBLIC_WEB_URL debe ser https');
    if (env.SEED_DEMO_DATA && !env.DEMO_MODE)
      problems.push('SEED_DEMO_DATA=true crea usuarios con contraseña conocida: solo con DEMO_MODE=true');
    if (problems.length > 0) throw new Error(`Configuración de producción insegura: ${problems.join('; ')}`);
  }
  if (env.SMTP_HOST && !env.MAIL_FROM)
    throw new Error('Configuración inválida: con SMTP_HOST hay que definir MAIL_FROM (p. ej. "Healthy Dose <pedidos@dominio>")');
  if (env.SEED_DEMO_DATA && env.SEED_DEMO_PASSWORD.length < 8)
    throw new Error('Configuración inválida: SEED_DEMO_PASSWORD necesita al menos 8 caracteres');
  return env;
}
