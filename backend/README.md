# Healthy Dose — API

NestJS 12 + Prisma 7 + PostgreSQL. Es la misma configuración del backend del hotel Camino Verde: sesión,
guards, validación con zod, PostgreSQL embebido para desarrollo y pruebas, y despliegue.

Cumple el mismo contrato que el backend simulado del frontend (`frontend/src/mocks`): mismas rutas, mismas
formas de respuesta y mismos mensajes. Por eso el frontend funciona igual con `VITE_USE_MOCKS=false`.

## Empezar (desarrollo)

Requiere Node 24. No necesita Docker ni instalar PostgreSQL.

```bash
cd backend
npm install
cp .env.example .env.local
npm run db:dev        # terminal 1: PostgreSQL local en el puerto 54330 (Ctrl+C para detenerlo)
npm run db:migrate    # aplica las migraciones a la base local
npm run start:dev     # terminal 2: API en http://localhost:3100
```

Al arrancar, la API crea la configuración provisional de la tienda. Con `SEED_DEMO_DATA=true` (valor de
`.env.example`) también siembra los datos de ejemplo del frontend: el catálogo real de 61 vitaminas, 24 pedidos y los usuarios
`admin@`, `vendedor@` y `cliente@healthydose.test`, con la contraseña de `SEED_DEMO_PASSWORD`.

Con `SEED_CATALOG=true` agrega además los 61 productos del catálogo de vitaminas (`src/seed/catalogo-vitaminas.ts`)
que todavía no existan, por slug o SKU: activos, con INVIMA "Pendiente del cliente", el precio sugerido de `docs/catalogo/precios.json`
(mercado colombiano) y stock 0 (se ven como "Agotado") hasta que el cliente lo cargue en el panel. De los que ya
están solo reemplaza el precio provisional de $1 de versiones anteriores.
Las fichas salen de `docs/catalogo/productos.json`; para regenerarlas: `python frontend/scripts/generar-catalogo.py`.

Para usar la tienda contra esta API:

```bash
cd frontend
VITE_USE_MOCKS=false npm run dev   # Vite reenvía /api a http://localhost:3100
```

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run start:dev` | API con recarga al guardar (lee `.env.local`) |
| `npm run db:dev` | PostgreSQL embebido para desarrollo (`.data/pg`) |
| `npm run db:migrate` | Crea y aplica una migración nueva tras cambiar `prisma/schema.prisma` |
| `npm test` | Pruebas e2e: levantan su propio PostgreSQL desechable y aplican las migraciones reales |
| `npm run typecheck` / `npm run lint` | TypeScript / oxlint |
| `npm run build` / `npm run start:prod` | Compilar / migrar y arrancar en producción |

## Rutas (prefijo `/api`; salud en `/health` y `/health/ready`)

Autenticación: `Authorization: Bearer <accessToken>` (15 min). El refresh token viaja solo en la cookie
httpOnly `hd_refresh` (ruta `/api/auth`, SameSite=Strict) y rota en cada uso. Los errores llegan como
`{ "message": "..." }` con el código HTTP del contrato. El 409 de pedidos lleva `{ code, message, lines }`.

| Grupo | Rutas | Quién |
| --- | --- | --- |
| Catálogo | `GET /products`, `/products/:slug`, `/categories`, `/goals`; `POST /products/lookup` | Público |
| Tienda | `GET /settings`, `/content`, `/content/legal/:slug`, `/shipping-zones`, `/reviews` | Público |
| Pedidos | `POST /orders`, `/orders/track`, `/coupons/validate` | Público (con sesión, el pedido queda en la cuenta) |
| Sesión | `POST /auth/login`, `/register`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password` | Público |
| Cuenta | `/me` (perfil, contraseña), `/me/orders`, `/me/addresses`, `/me/cart`, `/me/reviews` | Cliente con sesión |
| Panel | `/admin/dashboard`, `orders`, `inventory`, `customers`, `content` (lectura) | ADMIN y VENDEDOR |
| Panel | `/admin/products` (escritura), `categories`, `goals`, `shipping-zones`, `coupons`, `settings`, `users` | Solo ADMIN |

## Reglas que garantiza el servidor

- **Sin sobreventa.** El pedido revalida precio y stock contra la base y reserva con un UPDATE condicionado
  dentro de la transacción. Además, una restricción CHECK impide stock negativo. La prueba
  `orders.e2e-spec.ts` lanza pedidos simultáneos por la última unidad.
- **Precios y totales del servidor**: envío por ciudad o departamento, envío gratis y cupón con uso atómico.
  Son las mismas funciones que usa el frontend (`src/domain/`, copiadas de `frontend/src/utils`; si cambian
  allá, cambian aquí).
- **Reserva y vencimiento.** Un pedido en `ENVIADO_WHATSAPP` reserva el stock durante `reserveHours`. Al
  vencer pasa a `VENCIDO` y devuelve las unidades una sola vez; se revisa al leer pedidos y cada 5 minutos.
- **Flujo de estados** de `src/domain/orders.ts`: pagar exige forma de pago y despachar exige transportadora
  y guía. Si dos personas cambian el mismo pedido a la vez, la segunda recibe 409.
- **Inventario con historial**: cada reserva, devolución, entrada con lote o ajuste queda en
  `stock_movements`, con quién y por qué. Al vender se consume primero el lote que vence antes.
- **Correo sin bloquear**: los correos se guardan en una cola y se envían cada 20 s. Si el SMTP falla, la
  petición no falla ni espera, y "recuperar contraseña" responde igual exista o no la cuenta.
- **Roles del plan §4.7.** Desactivar a un cliente o a un usuario del panel cierra sus sesiones.

## Pendiente (no se inventa: depende del cliente o de una decisión)

- **Proveedor de correo**: el envío ya está hecho (SMTP genérico con cola en `email_outbox`, copiado del
  hotel; reintenta hasta 5 veces). Solo faltan los datos SMTP del proveedor que elija el cliente
  (`SMTP_*` y `MAIL_FROM`). Sin ellos, cada correo queda registrado como `SKIPPED` y, en modo demo, el
  enlace de restablecer aparece en el registro del servidor.
- **Fotos**: llegan en base64 dentro del JSON (límite `JSON_BODY_LIMIT_MB`). Para producción conviene un
  almacenamiento de archivos; el hotel usa Cloudflare R2.
- **`soldCount`**: el orden "Más vendidos" usa el valor sembrado y no se recalcula con las ventas, igual que
  en el backend simulado. Hay que definir si cuenta desde que el pedido se confirma o desde que se entrega.
- Tarifas, textos legales, tiempos de reserva y datos de la tienda: `docs/CONTENIDO_PENDIENTE.md`.
