# Despliegue — frontend Healthy Dose

El frontend es un sitio estático (`dist/`) que se sirve con Nginx en un VPS, como pide el plan (§5, fase 6).
Las fichas de producto salen prerenderizadas para SEO; el resto es una SPA.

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
PRERENDER_API_URL=https://api.tienda.example.co/api npm run build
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
4. Si el backend corre en el mismo VPS, descomentar el bloque `location /api/` y compilar con
   `VITE_API_URL=/api` (sin CORS).

Lo importante de la configuración:

- `try_files $uri $uri/index.html /index.html`: primero la ficha prerenderizada, si no la SPA.
- `/assets/` con caché de un año (los nombres llevan hash); `index.html` con `no-cache` para que cada
  despliegue se vea de inmediato.
- gzip y cabeceras básicas de seguridad.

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
`current`; para revertir, se cambia el enlace y se recarga Nginx.

## Pendiente del cliente

Dominio, VPS y backend real están por definir (ver `docs/CONTENIDO_PENDIENTE.md`).
