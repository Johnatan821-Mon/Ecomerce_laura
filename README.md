# Healthy Dose

Tienda de bienestar: catálogo, carrito, pedido por WhatsApp, cuenta del cliente y panel administrativo.

| Carpeta | Qué contiene |
| --- | --- |
| `frontend/` | React + Vite. Funciona solo, con un backend simulado (MSW). Ver `frontend/README.md`. |
| `backend/` | API real (pendiente). El contrato que debe cumplir está en `backend/README.md`. |
| `deploy/` | Configuración de Nginx para el VPS. |
| `docs/` | Despliegue y contenido pendiente del cliente. |

Plan del proyecto: `Plan de Trabajo – Frontend Healthy Dose.md`.

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
