# Plan de Trabajo – Frontend Healthy Dose

Dec 5, 2026 · @johnatan

## 1. Objetivo

Desarrollar la tienda online de **Healthy Dose**: una vitrina pública y responsiva donde el cliente descubre productos de bienestar, arma su carrito y envía el pedido por **WhatsApp**, donde el negocio confirma el pago y el envío. Un panel administrativo permite gestionar catálogo, inventario, pedidos y clientes.

**Decisiones tomadas**

| Tema | Decisión |
| --- | --- |
| Negocio | Tienda general de bienestar con marca propia, Healthy Dose |
| Qué se vende | Productos físicos con envío a domicilio |
| Cierre de la venta | Pedido por WhatsApp; sin pasarela de pago en el MVP |
| Cuentas de cliente | Opcionales: se compra sin registro; con cuenta se guarda historial y direcciones |
| Administración | Panel completo: productos, inventario, pedidos y estados, clientes, reportes |
| Stack | El mismo del plan del hotel: React + Vite + TypeScript + Tailwind + shadcn/ui |

**Supuestos provisionales** (se cambian sin rediseñar): categorías de bienestar (suplementos, vitaminas, proteína y deporte, snacks saludables, bebidas e infusiones, cuidado personal natural), envíos a todo Colombia y un número de WhatsApp de ejemplo.

## 2. Stack técnico

Se conserva el stack del hotel; salen las piezas de reservas y entran las propias de una tienda.

| Componente | Tecnología | Cambio frente al hotel |
| --- | --- | --- |
| Framework | React 18 + Vite | Igual |
| Lenguaje | TypeScript | Igual |
| Estilos | Tailwind CSS | Igual; tokens de marca Healthy Dose |
| Componentes UI | shadcn/ui (Radix UI) | Igual |
| Estado global | Zustand + `persist` | Nuevo uso: carrito y favoritos guardados en el navegador |
| Peticiones HTTP | Axios + TanStack Query | Igual |
| Formularios | React Hook Form + Zod | Igual; validación de celular y dirección colombianos |
| Router | React Router v6 | Igual; filtros del catálogo en la URL (`?cat=&orden=&q=`) |
| SEO | react-helmet-async + prerender de fichas | Nuevo: las fichas de producto deben indexarse en Google |
| Gráficas admin | Recharts | Nuevo (antes opcional) |
| Mocks | MSW | Igual: el frontend avanza sin backend |
| Fechas | Day.js | Sin plugin de zonas horarias: la tienda opera en hora de Colombia |
| Testing | Vitest + React Testing Library | Igual |
| Linting | ESLint + Prettier | Igual |

Salen FullCalendar, react-day-picker en modo rango y la lógica multizona. El enlace a WhatsApp se arma con `https://wa.me/<número>?text=<mensaje>` sin librerías extra.

## 3. Arquitectura general

La estructura por *features* del hotel se mantiene; los módulos de reservas se cambian por catálogo, carrito y pedidos.

```
src/
├── api/          # Clientes Axios: auth, products, categories, orders, shipping, admin
├── assets/       # Logo, fuentes, íconos, imágenes de marca
├── components/   # Button, Card, Modal, Drawer, Badge, QuantityStepper, PriceTag…
├── features/
│   ├── catalog/    # listado, filtros, ficha de producto
│   ├── cart/       # carrito lateral, totales, envío
│   ├── checkout/   # datos de envío + mensaje de WhatsApp
│   ├── account/    # perfil, direcciones, mis pedidos, favoritos
│   ├── auth/
│   └── admin/
├── hooks/        # useCart, useAuth, useDebounce…
├── layouts/      # StoreLayout, AccountLayout, AdminLayout
├── router/       # rutas y guards (ProtectedRoute, AdminRoute)
├── store/        # cartStore, wishlistStore, uiStore (Zustand)
├── types/
└── utils/        # formato COP, buildWhatsAppMessage, cálculo de envío
```

**Modelo de producto (vista frontend)**

| Entidad | Campos clave |
| --- | --- |
| Producto | nombre, slug, categoría, marca, descripción, beneficios, modo de uso, ingredientes, advertencias, registro sanitario INVIMA, fotos, etiquetas (nuevo, más vendido, oferta), activo |
| Variante | sabor, presentación (ej. 500 g, 60 cápsulas), SKU, precio, precio anterior real, stock, peso |
| Categoría | nombre, slug, imagen, orden |
| Pedido | código (HD-00123), cliente o invitado, líneas, subtotal, envío, descuento, total, dirección, estado, guía de transporte, notas |
| Zona de envío | departamento o ciudad, tarifa, días estimados, monto para envío gratis |

**Rutas**

- `/` → Landing
- `/tienda` → Catálogo (filtros por categoría, precio, objetivo y orden en la URL)
- `/tienda/:categoria` → Catálogo filtrado
- `/producto/:slug` → Ficha de producto
- `/carrito` → Carrito en pantalla completa (en escritorio se usa también el carrito lateral)
- `/pedido` → Datos de envío y envío del pedido por WhatsApp
- `/pedido/:codigo` → Seguimiento del pedido (con código y celular, sin cuenta)
- `/login`, `/registro`, `/recuperar` → Autenticación
- `/mi-cuenta/*` → Perfil, direcciones, mis pedidos, favoritos
- `/legal/:pagina` → Términos, privacidad, envíos, cambios y devoluciones
- `/admin/*` → Panel administrativo (solo ADMIN)

## 4. Módulos y vistas

### 4.1 Landing

- Hero con propuesta de valor, buscador y CTA a la tienda; foto real de producto (no de banco genérico)
- Barra de beneficios: envío a todo Colombia, pedido fácil por WhatsApp, productos con registro sanitario, asesoría
- Compra por objetivo: energía, descanso, defensas, rendimiento deportivo, piel y cabello, control de peso
- Categorías, más vendidos y novedades (secciones alimentadas desde el admin)
- Promoción vigente con fecha de fin real configurada en el admin; se oculta sola al vencer
- Cómo comprar en 3 pasos: elige, envía por WhatsApp, recibe en casa
- Reseñas verificadas (solo de pedidos entregados; sin reseñas inventadas)
- Preguntas frecuentes, botón flotante de WhatsApp y footer con contacto, horarios y políticas

### 4.2 Catálogo

- Grilla de productos con filtros: categoría, objetivo, marca, rango de precio, solo con stock
- Orden: destacados, precio, más vendidos, novedades
- Búsqueda con *debounce* y sin tildes ("proteina" encuentra "Proteína")
- Filtros, búsqueda y página en la URL, para compartir o volver atrás sin perder la búsqueda
- Tarjeta: foto, marca, nombre, presentación, precio, precio anterior solo si es real, etiqueta de agotado, botón Agregar
- Paginación o "cargar más" (24 por página); estado vacío con sugerencias

### 4.3 Ficha de producto

- Galería con zoom, selector de variante (sabor, presentación) que actualiza precio y stock
- Pestañas: descripción, beneficios, modo de uso, ingredientes / tabla nutricional, advertencias
- Registro sanitario INVIMA visible y leyenda obligatoria cuando aplique
- Selector de cantidad limitado al stock; aviso de pocas unidades
- Botones Agregar al carrito y Pedir ahora por WhatsApp
- Productos relacionados; metadatos SEO (título, descripción, imagen, datos estructurados `Product`)

### 4.4 Carrito

- Carrito lateral desde cualquier página y vista `/carrito` en móvil
- Cambiar cantidad, quitar, vaciar con confirmación en modal propio (no `confirm()` del navegador)
- Subtotal, ahorro real, envío estimado según ciudad, barra de progreso hacia el envío gratis
- Cupón de descuento (validado por el backend)
- Carrito guardado en el navegador; al iniciar sesión se une con el carrito de la cuenta
- El backend vuelve a validar precios y stock antes de crear el pedido

### 4.5 Pedido por WhatsApp (flujo crítico)

> El pedido **no se paga en la web**: se registra en el sistema y se envía por WhatsApp, donde el negocio confirma disponibilidad, total y forma de pago.

1. **Datos de envío:** nombre, celular, correo (opcional), cédula (opcional, para factura), departamento, ciudad, dirección, barrio, notas. Si hay sesión, se precargan las direcciones guardadas.
2. **Resumen:** productos, cantidades, subtotal, envío, descuento y total en COP; aceptación de términos y del tratamiento de datos (Ley 1581).
3. **Registrar pedido:** el frontend llama al backend, que valida stock y precios y devuelve un código (ej. HD-00123) con estado `ENVIADO_WHATSAPP`.
4. **Abrir WhatsApp:** se arma el mensaje con el código, las líneas del pedido, el total y la dirección, y se abre `wa.me` en una pestaña nueva.
5. **Pantalla de confirmación:** código del pedido, qué sigue ("te escribiremos para confirmar el pago"), botón para reabrir WhatsApp y botón para **copiar el mensaje** si WhatsApp no abrió.

Ejemplo del mensaje:

```
Hola Healthy Dose, quiero hacer este pedido:
Pedido HD-00123
• 1 × Proteína Whey Vainilla 2 lb – $189.900
• 2 × Vitamina C 1000 mg 60 tab – $79.800
Subtotal: $269.700 · Envío: $0 · Total: $269.700
Enviar a: Calle 10 # 20-30, Medellín, Antioquia
A nombre de: Laura Gómez · 300 123 4567
```

**Estados del pedido:** `ENVIADO_WHATSAPP` → `CONFIRMADO` → `PAGADO` → `EN_PREPARACION` → `DESPACHADO` (con guía) → `ENTREGADO`; o `CANCELADO` desde cualquier estado antes de despachar. Un pedido sin confirmar en 48 h queda como `VENCIDO`.

### 4.6 Cuenta del cliente (opcional)

- Registro e inicio de sesión (correo y contraseña; Google como opción futura) y recuperación de contraseña
- Mis pedidos: listado con estado, detalle, número de guía, botón "repetir pedido"
- Direcciones guardadas, datos personales, favoritos
- Seguimiento sin cuenta en `/pedido/:codigo` con el celular del pedido

### 4.7 Panel administrativo

- **Dashboard:** pedidos del día por estado, ventas de la semana y del mes, productos más vendidos, alertas de stock bajo y de lotes próximos a vencer
- **Pedidos:** tabla y tablero por estado; cambiar estado, registrar forma de pago acordada, transportadora y guía; abrir el chat de WhatsApp del cliente con un clic; nota interna
- **Crear pedido manual:** para ventas que llegan por WhatsApp sin pasar por la web
- **Productos:** CRUD con variantes, fotos (arrastrar y ordenar), etiquetas, SEO, activar o desactivar
- **Inventario:** stock por variante, ajustes con motivo, historial de movimientos, lote y fecha de vencimiento
- **Categorías y objetivos:** CRUD con orden e imagen
- **Clientes:** listado, historial de pedidos, activar o desactivar
- **Contenido:** banners del hero, promoción vigente con fechas, secciones de la landing, preguntas frecuentes
- **Envíos:** tarifas por departamento o ciudad, días estimados, monto para envío gratis
- **Cupones:** porcentaje o valor fijo, vigencia, usos máximos, monto mínimo
- **Configuración:** número de WhatsApp, horario de atención, datos de contacto, redes sociales
- **Reportes:** rango de fechas y exportación CSV (ventas, pedidos, productos, inventario)
- **Usuarios admin:** roles ADMIN y VENDEDOR (el vendedor gestiona pedidos pero no precios ni configuración)

## 5. Fases, tiempos y criterios de aceptación

El proyecto base toma entre **14 y 21 semanas**. Es más corto que el del hotel porque no tiene pasarela, calendarios ni zonas horarias. Los tiempos incluyen un margen del 25 % y suponen que el backend corre en paralelo desde la fase 1, con mocks (MSW) mientras no esté listo.

| Fase | Alcance | Mín. (semanas) | Máx. (semanas) | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| 0 – Setup y sistema de diseño | Scaffold, Tailwind, shadcn/ui, tokens de marca, componentes base (Button, Card, Drawer, Modal, QuantityStepper, PriceTag, Toast), layouts, router, Axios con interceptores, MSW | 1,5 | 2,5 | Corre en local; componentes base en una página de referencia |
| 1 – Landing, legales y autenticación | Landing completa, páginas legales, banner de cookies, registro, login y recuperación, guards | 2 | 3 | Landing publicada; registro y login funcionan con el backend |
| 2 – Catálogo y ficha de producto | Grilla, filtros y orden en la URL, búsqueda, ficha con variantes, SEO y prerender | 2,5 | 3,5 | Se navega, filtra y abre cualquier producto con datos reales; fichas indexables |
| 3 – Carrito y pedido por WhatsApp | Carrito persistente, cálculo de envío, cupones, formulario de envío, registro del pedido, mensaje y apertura de WhatsApp, confirmación, seguimiento sin cuenta | 2 | 3 | Un pedido llega al WhatsApp del negocio con código y queda registrado en el sistema |
| 4 – Cuenta del cliente | Mis pedidos, repetir pedido, direcciones, perfil, favoritos | 1 | 1,5 | El cliente ve sus pedidos y su estado; los datos se precargan al pedir |
| 5 – Panel administrativo | Dashboard, pedidos y estados, pedido manual, productos y variantes, inventario y lotes, categorías, clientes, contenido, envíos, cupones, configuración, reportes CSV, roles | 3,5 | 5 | El negocio opera la tienda completa sin tocar código |
| 6 – QA, SEO y despliegue | Pruebas del flujo de pedido, accesibilidad WCAG AA, rendimiento, revisión responsiva, build y despliegue en VPS con Nginx | 1,5 | 2,5 | Lighthouse ≥ 85 en Performance, Accessibility y SEO; sin errores de consola |
| **Total** |  | **14** | **21** |  |

**Fases futuras (no incluidas en el total)**

| Fase | Alcance | Mín. (semanas) | Máx. (semanas) |
| --- | --- | --- | --- |
| 7 – Pago en línea | Wompi (PSE, tarjeta, Nequi) como opción adicional al pedido por WhatsApp; páginas de retorno y polling | 2 | 3 |
| 8 – WhatsApp Business API | Mensajes automáticos de confirmación, despacho y entrega desde el sistema (WhatsApp Cloud API de Meta) | 1,5 | 2,5 |

## 6. UX/UI y mejoras frente a la tienda anterior (Velora)

Del index de Velora se conserva la base de calidad y se corrige lo que en producción sería un riesgo o una deuda técnica.

| Se conserva de Velora | Se mejora en Healthy Dose |
| --- | --- |
| Tokens de diseño centralizados (colores, radios, sombras, tipografía) | Paleta propia de bienestar; tokens en `tailwind.config` y variables CSS de shadcn |
| Accesibilidad: *skip link*, foco visible, foco atrapado en modales, `aria-live` en resultados | Se pasa a componentes Radix, que resuelven foco y teclado de forma probada |
| Validación por campo con mensajes claros | Esquemas Zod compartidos entre formularios y API |
| Búsqueda sin tildes, filtros por categoría, orden, estados vacíos | Filtros en la URL, *debounce*, paginación y filtro "solo con stock" |
| Carrito lateral con totales y barra de envío gratis | Envío calculado por ciudad; precios y stock revalidados por el backend |
| `prefers-reduced-motion` y animaciones suaves | Se mantiene |
| — | Un solo archivo de 1.800 líneas pasa a componentes y *features* con pruebas |
| Precios tachados y descuentos fijos en el código | Precio anterior solo si existió de verdad (lo registra el admin); nada de descuentos inflados |
| Contador de oferta que se reinicia cada medianoche | Promociones con fecha real de inicio y fin; sin urgencia falsa |
| Calificaciones y reseñas escritas en el código | Reseñas solo de pedidos entregados |
| Login de demostración y checkout que no envía nada | Autenticación real y pedido registrado y enviado por WhatsApp |
| `confirm()` del navegador para vaciar el carrito | Modal propio y accesible |
| Imágenes de banco sin optimizar | Fotos propias en WebP/AVIF con `srcset` y carga diferida |

**Principios de experiencia**

- **Mobile-first:** la mayoría de pedidos por WhatsApp se harán desde el celular; el botón de pedido queda fijo abajo en móvil.
- **Confianza:** registro sanitario visible, políticas claras, contacto real y horario de respuesta del WhatsApp.
- **Precio transparente:** subtotal, envío y descuento antes de enviar el pedido; el total del mensaje coincide con el de la web.
- **Pocos pasos:** de la ficha al WhatsApp en máximo 3 pantallas, sin registro obligatorio.
- **Feedback inmediato:** toasts al agregar, estados de carga y errores comprensibles.
- **Lista para i18n:** textos fuera de los componentes, aunque el idioma inicial sea español.

## 7. Consideraciones regulatorias (a validar con un abogado o asesor)

- **Publicidad de suplementos:** la norma exige que el INVIMA apruebe antes la publicidad de los suplementos dietarios ([Decreto 3249 de 2006, art. 24](https://www.invima.gov.co/biblioteca/download/83998)). Tampoco se permiten mensajes preventivos o terapéuticos, ni información que exagere o engañe ([concepto INVIMA 2021](https://normograma.invima.gov.co/compilacion/docs/concepto_invima_0000039_2021.htm)). La web cuenta como publicidad: textos de beneficios, banners y la sección "Compra por objetivo" deben revisarse antes de publicar.
- **Registro sanitario:** cada suplemento debe tener registro vigente; el admin exige el número antes de activar el producto y la ficha lo muestra.
- **Derecho de retracto:** las ventas a distancia tienen 5 días hábiles desde la entrega ([Ley 1480 de 2011, art. 47](https://leyes.co/el_estatuto_del_consumidor/47.htm)). Ese artículo excluye bienes perecederos y de uso personal: validar si aplica a estos productos y reflejarlo en la política de devoluciones.
- **Datos personales (Ley 1581):** aceptación explícita del tratamiento de datos antes de registrar el pedido; política publicada.
- **Facturación electrónica DIAN:** definir si la factura se genera desde el panel o desde el software contable del negocio.

## 8. Pendientes por definir con el cliente

- [ ] Categorías y objetivos definitivos del catálogo
- [ ] Número de WhatsApp que recibe los pedidos y horario de atención
- [ ] Zonas de envío, tarifas, transportadora y monto para envío gratis
- [ ] Formas de pago que se acuerdan por WhatsApp (transferencia, Nequi, Daviplata, contra entrega)
- [ ] ¿El stock se descuenta al registrar el pedido o al confirmarlo? (recomendado: reservar 48 h y liberar si vence)
- [ ] Logo, paleta final y fotografía de producto
- [ ] Facturación electrónica: desde el panel o desde el software contable
- [ ] Dominio y hosting (VPS con Nginx, como el hotel)

Sources: [Decreto 3249 de 2006 (INVIMA)](https://normograma.invima.gov.co/compilacion/docs/decreto_3249_2006.htm)
