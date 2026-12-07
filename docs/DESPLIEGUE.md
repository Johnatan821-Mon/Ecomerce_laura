# Despliegue — Healthy Dose

En un VPS: Nginx sirve el frontend estático (`frontend/dist/`) y reenvía `/api/` a la API (`backend/`), que
corre en el mismo equipo en el puerto 3100 con PostgreSQL. Las fichas de producto salen prerenderizadas para
SEO; el resto es una SPA. La API se publica primero, porque el prerender lee los productos de ella.

## 1. Variables de entorno

Se leen **al compilar** (`VITE_*`): después de cambiarlas hay que volver a compilar.

| Variable | Uso | Ejemplo |
| --- | --- | --- |
| `VITE_API_URL` | URL del backend | `/api` (mismo dominio, ver §3) o `https://api.tienda.example.co/api` |
| `VITE_USE_MOCKS` | `true`: datos de prueba en el navegador (MSW), sin backend. **`false` en producción** | `false` |
| `VITE_WHATSAPP` | Respaldo del número de pedidos si el backend no responde. El real se cambia en Panel › Configuración | `573001234567` |
| `VITE_SITE_URL` | Dominio público, sin `/` final. Lo usan el prerender (canonical, JSON-LD), `sitemap.xml` y `robots.txt` | `https://tienda.example.co` |
| `PRERENDER_API_URL` | Opcional. Backend del que el prerender lee los productos. Sin ella usa los datos de ejemplo | `https://api.tienda.example.co/api` |

Con `VITE_USE_MOCKS=true` el sitio funciona solo (demo), pero los pedidos y cambios del panel quedan en el
navegador de cada persona (`localStorage`, clave `hd-mock-db-v1`). No sirve para operar la tienda.

## 2. Compilar

Requiere Node 24 (el prerender ejecuta TypeScript nativo).

```bash
cd frontend
npm ci
VITE_USE_MOCKS=false VITE_API_URL=/api VITE_SITE_URL=https://tienda.example.co \
PRERENDER_API_URL=https://tienda.example.co/api npm run build
```

`npm run build` hace typecheck, `vite build` y el prerender: `dist/producto/<slug>/index.html`,
`dist/sitemap.xml` y `dist/robots.txt` (bloquea `/admin`, `/mi-cuenta`, `/pedido` y `/carrito`).

Antes de publicar: `npm run lint`, `npm test` y revisar que el resumen del prerender diga el número de
productos esperado.

## 3. Nginx en el VPS

1. Copiar `frontend/dist/` a `/var/www/healthydose/dist` (por ejemplo `rsync -a --delete frontend/dist/ usuario@vps:/var/www/healthydose/dist/`).
2. Copiar `deploy/nginx.conf` a `/etc/nginx/sites-available/healthydose`, cambiar `server_name`,
   enlazarlo en `sites-enabled`, `sudo nginx -t` y `sudo systemctl reload nginx`.
3. HTTPS con `sudo certbot --nginx -d tienda.example.co`.
4. El bloque `location /api/` reenvía a la API en `127.0.0.1:3100` (ver §6). Si la API va en otro servidor,
   cambiar `proxy_pass` o quitar el bloque y compilar con la URL completa en `VITE_API_URL`.

Lo importante de la configuración:

- `try_files $uri $uri/index.html /index.html`: primero la ficha prerenderizada, si no la SPA.
- `/assets/` con caché de un año (los nombres llevan hash); `index.html` con `no-cache` para que cada
  despliegue se vea de inmediato.
- gzip y cabeceras básicas de seguridad.
- `client_max_body_size 16m` en `/api/`: las fotos de producto llegan en base64 dentro del JSON.

## 4. Comprobaciones después de publicar

- `curl -I https://tienda.example.co/producto/<slug>/` responde 200 y el HTML trae `<title>` y JSON-LD.
- Una ruta interna recargada (`/tienda/proteinas`, `/admin`) responde 200, no 404.
- Lighthouse (Chrome DevTools › Lighthouse, modo móvil) en inicio, catálogo y una ficha: la meta del plan
  es ≥ 85 en Performance, Accessibility y SEO, y la consola sin errores.
- Hacer un pedido de prueba completo y verificar que el mensaje llega al WhatsApp configurado.
- Registrar la URL de `sitemap.xml` en Google Search Console.

### Última medición (2026-12-05, Lighthouse 13.7 móvil, build de producción en local)

| Página | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- |
| Inicio | 75 | 100 | 100 | 100 |
| Ficha de producto | 66 | 96 → corregido después de medir | 100 | 100 |
| Catálogo | 73 | 99 | 100 | 100 |

Medido con `VITE_USE_MOCKS=true`: el backend simulado (MSW y datos de ejemplo, ~150 KB comprimidos) se
descarga y ejecuta antes de pintar la tienda, y es lo que más pesa. El mismo inicio sin el backend simulado
dio 86 en Performance, pero sin datos (no había backend), así que es una cota optimista. La medición que
vale para la meta del plan (≥ 85) es la del sitio publicado con el backend real. Lo que queda en la app
sola son ~570 ms de bloqueo por JavaScript.

**Ficha de producto, 2026-12-06.** Accessibility quedó en 100 tras la corrección de contraste. La página de
entrada ahora se descarga en paralelo con el arranque de los mocks (`frontend/src/router/preload.ts`): la petición del
producto sale a 1,3 s en lugar de 2,1 s. Performance dio entre 49 y 56 en tres corridas, con el equipo
cargado (otra build y un servidor de desarrollo abiertos), así que la cifra varía mucho entre corridas. MSW
solo suma ~1,8 s de ejecución de JavaScript con la CPU limitada. Por eso la cifra válida sigue siendo la del
sitio publicado con el backend real.

## 5. Volver a una versión anterior

Guardar cada `dist/` con fecha (`/var/www/healthydose/releases/2026-12-05/`) y apuntar `root` a un enlace
`current`; para revertir, se cambia el enlace y se recarga Nginx. En la API, volver al commit anterior y
compilar de nuevo; las migraciones de Prisma no se deshacen solas, así que un cambio de base se revisa antes.

## 6. API (backend/)

Requiere Node 24 y PostgreSQL 16 o superior (del VPS o administrado). La API valida su configuración al
arrancar y se niega a correr en producción con valores inseguros.

| Variable | Producción |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | `3100` (el de `deploy/nginx.conf`) |
| `DATABASE_URL` | `postgresql://usuario:clave@localhost:5432/healthydose` |
| `JWT_ACCESS_SECRET` | 32 caracteres aleatorios o más (`openssl rand -base64 48`) |
| `COOKIE_SECURE` | `true` (obligatorio) |
| `CORS_ORIGINS` | `https://tienda.example.co` (https y sin comodines; también se usa para validar el origen al renovar la sesión) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Primer administrador. Se crea solo si no hay ninguno; después se puede borrar la contraseña del entorno |
| `SEED_DEMO_DATA` | `false`. Con `true` crea usuarios de ejemplo con contraseña conocida y exige `DEMO_MODE=true` |
| `SEED_CATALOG` | `true` para cargar el catálogo de vitaminas (61 productos con precio sugerido y stock 0 hasta cargarlo en el panel). Solo agrega los que falten; no pisa cambios |
| `DEMO_MODE` | `false` en la tienda real |
| `PUBLIC_WEB_URL` | `https://tienda.example.co` (https obligatorio): base de los enlaces de los correos |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD` | Los del proveedor de correo. Sin `SMTP_HOST` no se envía nada (queda registrado en `email_outbox`) |
| `MAIL_FROM` | Remitente, obligatorio con SMTP: `Healthy Dose <pedidos@dominio>`. Conviene configurar SPF y DKIM del dominio en el proveedor |

El resto (`JWT_ACCESS_TTL_SECONDS`, `REFRESH_TTL_DAYS`, `LOGIN_RATE_LIMIT_PER_MIN`, `JSON_BODY_LIMIT_MB`,
`DB_POOL_MAX`) tiene valores por defecto razonables; están en `backend/.env.example`.

```bash
cd backend
npm ci
npm run build          # genera el cliente de Prisma y compila a dist/
npm run start:prod     # aplica las migraciones pendientes y arranca
```

Para que arranque con el equipo y se reinicie si se cae, un servicio de systemd
(`/etc/systemd/system/healthydose-api.service`):

```ini
[Unit]
Description=Healthy Dose API
After=network.target postgresql.service

[Service]
WorkingDirectory=/srv/healthydose/backend
EnvironmentFile=/etc/healthydose/api.env
ExecStart=/usr/bin/npm run start:prod
Restart=on-failure
User=healthydose

[Install]
WantedBy=multi-user.target
```

`sudo systemctl enable --now healthydose-api`. Comprobaciones: `curl http://127.0.0.1:3100/health/ready`
responde 200 (la base contesta) y `curl https://tienda.example.co/api/settings` devuelve la configuración.

Después, compilar el frontend con `PRERENDER_API_URL=https://tienda.example.co/api` para que las fichas
prerenderizadas salgan de los productos reales.

Respaldos: `pg_dump` diario de la base (pedidos, clientes e inventario solo viven ahí).

## Pendiente del cliente

Dominio, VPS, correo para recuperar contraseñas y almacenamiento de fotos están por definir (ver
`docs/CONTENIDO_PENDIENTE.md` y `backend/README.md`).
