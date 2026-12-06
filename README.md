# Healthy Dose

Tienda de bienestar: catálogo, carrito, pedido por WhatsApp, cuenta del cliente y panel administrativo.

| Carpeta | Qué contiene |
| --- | --- |
| `frontend/` | React + Vite. Funciona solo, con un backend simulado (MSW). Ver `frontend/README.md`. |
| `backend/` | API real: NestJS + Prisma + PostgreSQL, mismo contrato que el backend simulado. Ver `backend/README.md`. |
| `deploy/` | Configuración de Nginx para el VPS. |
| `docs/` | Despliegue y contenido pendiente del cliente. |

Plan del proyecto: `Plan de Trabajo – Frontend Healthy Dose.md`.

```bash
cd frontend
npm install
cp .env.example .env
npm run dev                        # con datos simulados, sin backend
```

Con la API real (dos terminales en `backend/`: `npm run db:dev` y `npm run start:dev`; ver `backend/README.md`):

```bash
cd frontend
VITE_USE_MOCKS=false npm run dev   # Vite reenvía /api a http://localhost:3100
```
