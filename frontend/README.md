# Healthy Dose — frontend

Tienda de bienestar: catálogo, carrito, pedido por WhatsApp (sin pasarela), cuenta del cliente y panel
administrativo. Plan completo en `../Plan de Trabajo – Frontend Healthy Dose.md`; contrato con el backend en `../backend/README.md`.

## Empezar

```bash
npm install
cp .env.example .env   # VITE_USE_MOCKS=true: backend simulado con MSW, sin servidor
npm run dev
```

Con el backend simulado, los datos viven en el navegador (`localStorage`, clave `hd-mock-db-v1`).
Para empezar de cero, borra esa clave.

Usuarios de prueba (contraseña `demo1234`):

| Correo | Rol |
| --- | --- |
| `admin@healthydose.test` | Administrador: todo el panel |
| `vendedor@healthydose.test` | Vendedor: pedidos, inventario, clientes; productos solo lectura |
| `cliente@healthydose.test` | Cliente con pedidos, direcciones y reseñas |

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Typecheck, build y prerender de fichas, `sitemap.xml` y `robots.txt` |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm test` | Pruebas (Vitest + Testing Library; el backend simulado corre en Node) |

## Rutas principales

- Tienda: `/`, `/tienda`, `/tienda/:categoria`, `/producto/:slug`, `/carrito`, `/pedido`, `/seguir-pedido`
- Cuenta: `/mi-cuenta` (pedidos, direcciones, favoritos, perfil)
- Panel: `/admin` (resumen, pedidos, productos, inventario, clientes, categorías, contenido, envíos,
  cupones, reportes, usuarios, configuración)
- Sistema de diseño: `/sistema`

## Documentos

- `../docs/CONTENIDO_PENDIENTE.md`: datos de ejemplo que debe reemplazar el cliente y revisión regulatoria.
- `../docs/DESPLIEGUE.md` y `../deploy/nginx.conf`: publicación en un VPS con Nginx.
