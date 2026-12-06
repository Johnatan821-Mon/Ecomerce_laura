# Healthy Dose — backend

Todavía no hay código: falta elegir el stack. El equipo ya hizo el backend del hotel Camino Verde con
Spring Boot 3 + PostgreSQL, y es la referencia natural si se quiere reutilizar esa configuración.

Mientras tanto el frontend funciona con un backend simulado (MSW). Ese backend simulado **es el contrato**:
el backend real debe responder las mismas rutas con las mismas formas de datos para que el frontend no cambie.

- Rutas y reglas: `frontend/src/mocks/handlers/` (`public.ts`, `account.ts`, `admin.ts`).
- Tipos de cada respuesta: `frontend/src/types/index.ts`.
- Validaciones de formularios (las mismas que debe repetir el servidor): `frontend/src/utils/validation.ts`.
- Datos de ejemplo para sembrar la base: `frontend/src/mocks/data.ts`.
- Pruebas del flujo que el backend real debe pasar igual: `frontend/src/mocks/*.test.ts`.

## Rutas (prefijo `/api`)

Autenticación: `Authorization: Bearer <accessToken>`; el refresh viaja en cookie (`POST /auth/refresh`).
Errores: `{ "message": "..." }` con el código HTTP correspondiente.

**Públicas**

| Método | Ruta |
| --- | --- |
| GET | `/settings`, `/categories`, `/goals`, `/shipping-zones`, `/content`, `/content/legal/:slug`, `/reviews` |
| GET | `/products`, `/products/:slug` |
| POST | `/products/lookup` (revalida precio y stock del carrito) |
| POST | `/coupons/validate` |
| POST | `/orders` (crea el pedido con código `HD-xxxxx` en estado `ENVIADO_WHATSAPP`), `/orders/track` |
| POST | `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/refresh`, `/auth/logout` |

**Cliente con sesión**

| Método | Ruta |
| --- | --- |
| GET | `/me/orders`, `/me/orders/:code` |
| GET, POST | `/me/addresses` |
| PUT, DELETE | `/me/addresses/:id` |
| PUT | `/me`, `/me/password` |
| GET, PUT | `/me/cart` |
| GET, POST | `/me/reviews` |

**Panel** (roles `ADMIN` y `VENDEDOR`; algunas solo `ADMIN`)

| Método | Ruta |
| --- | --- |
| GET | `/admin/dashboard` |
| GET, POST | `/admin/orders` (POST: pedido manual) |
| GET, PATCH | `/admin/orders/:code` (PATCH: cambio de estado) |
| GET, POST | `/admin/products` |
| PUT | `/admin/products/:id` |
| GET | `/admin/inventory`, `/admin/inventory/movements` |
| POST | `/admin/inventory/adjust` |
| PUT | `/admin/categories`, `/admin/goals`, `/admin/shipping-zones`, `/admin/settings` |
| GET | `/admin/customers` |
| PATCH | `/admin/customers/:id` |
| GET, PUT | `/admin/content`, `/admin/coupons` |
| GET, POST | `/admin/users` |
| PATCH | `/admin/users/:id` |

## Reglas que el servidor no puede delegar al frontend

- Volver a calcular precios, descuentos, envío y stock al crear el pedido; nunca confiar en los del cliente.
- Un pedido que sigue en `ENVIADO_WHATSAPP` después de `expiresAt` pasa a `VENCIDO` y libera el stock.
- Las transiciones de estado válidas están en `frontend/src/utils/orders.ts` (`canMoveTo`).
- Cada movimiento de inventario queda registrado (`/admin/inventory/movements`).

Los valores de negocio (tarifas, tiempos de vencimiento, textos legales) siguen pendientes del cliente:
ver `docs/CONTENIDO_PENDIENTE.md`.
