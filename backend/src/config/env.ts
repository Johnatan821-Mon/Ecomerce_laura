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
    if (env.SEED_DEMO_DATA && !env.DEMO_MODE)
      problems.push('SEED_DEMO_DATA=true crea usuarios con contraseña conocida: solo con DEMO_MODE=true');
    if (problems.length > 0) throw new Error(`Configuración de producción insegura: ${problems.join('; ')}`);
  }
  if (env.SEED_DEMO_DATA && env.SEED_DEMO_PASSWORD.length < 8)
    throw new Error('Configuración inválida: SEED_DEMO_PASSWORD necesita al menos 8 caracteres');
  return env;
}
