# Contenido pendiente del cliente

Todo lo que hoy es de ejemplo en el frontend y debe reemplazar Healthy Dose (plan §8). Mientras
tanto se muestra un marcador claro, nunca un dato inventado.

| Dato | Dónde se cambia | Estado actual |
| --- | --- | --- |
| Número de WhatsApp que recibe los pedidos | Panel › Configuración (y `VITE_WHATSAPP` como respaldo) | 573000000000 de ejemplo |
| Horario de atención, correo, teléfono, redes | Panel › Configuración | "Horario pendiente del cliente" |
| Categorías y objetivos definitivos | Panel › Categorías | Supuestos del plan §1 |
| Productos, fotos, descripciones, modo de uso, ingredientes, advertencias | Panel › Productos | 31 productos ficticios ("Marca A…H"), sin fotos |
| Registro sanitario INVIMA de cada suplemento | Panel › Productos | "Pendiente del cliente" |
| Leyenda obligatoria de suplementos | Panel › Productos (campo Leyenda) | Vacía |
| Zonas, tarifas y tiempos de envío, transportadora | Panel › Envíos | Tarifas de ejemplo para 7 departamentos |
| Monto para envío gratis | Panel › Configuración | $200.000 de ejemplo |
| Formas de pago que se acuerdan por WhatsApp | Panel › Pedidos (campo libre) | Texto libre |
| Reserva de stock: al registrar o al confirmar | Panel › Configuración (horas de reserva) | Se reserva al registrar, 48 h |
| Textos legales: términos, datos (Ley 1581), envíos, cambios y retracto | Panel › Contenido | Marcadores |
| Banner del inicio, promoción vigente y preguntas frecuentes | Panel › Contenido | Textos de ejemplo |
| Logo, paleta final y fotografía | `frontend/src/components/brand.tsx`, `frontend/tailwind.config.js` | Cápsula provisional |
| Dominio y hosting | `docs/DESPLIEGUE.md` | Por definir |
| Proveedor de correo y remitente (enlaces para recuperar contraseña) | Variables `SMTP_*` y `MAIL_FROM` de la API (`docs/DESPLIEGUE.md` §6) | El envío está listo; sin datos SMTP solo se registra |
| Almacenamiento de fotos de producto | `backend/` (pendiente de integrar) | Las fotos se guardan dentro de la base |

## Revisión regulatoria antes de publicar (plan §7)

- Textos de beneficios, banners y "Compra por objetivo": la publicidad de suplementos requiere
  aprobación previa del INVIMA y no admite mensajes terapéuticos o preventivos.
- Política de retracto (Ley 1480, art. 47) y su aplicación a productos de uso personal.
- Facturación electrónica DIAN: desde el panel o desde el software contable.
