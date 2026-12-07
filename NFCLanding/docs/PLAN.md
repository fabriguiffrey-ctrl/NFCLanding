# Plan de producto y arquitectura — detoque.

Documento vivo con las decisiones tomadas en la sesión "Sitios web multi-tenant con elementos administrables" y el plan de implementación por fases.

Fecha de decisión: 2026-11-11

## 1. Resumen del producto

detoque vende **sitios web + puntos QR/Toque** para negocios. No se venden por separado: cada cliente recibe una web administrable y sus puntos digitales. La web pública abre al acercar el celular al punto detoque o escanear el QR.

- Mercado inicial: Argentina.
- Idioma: español de Argentina (es-AR).
- Moneda: pesos argentinos (ARS).
- Venta: asistida por detoque en v1; autoservicio en una fase posterior.

## 2. Decisiones de producto

| Tema | Decisión |
| --- | --- |
| Estructura de la web | One-page con secciones fijas configurables. Sin constructor libre tipo Webflow en v1. |
| Módulos estándar | Catálogo, formularios, FAQ, galería, accesos/botones, ubicación y contacto. |
| Módulos opcionales | Carrito/pedidos, reservas/turnos, blog, cupones y pagos online. |
| Planes | START / PRO / BUSINESS. Setup único + abono mensual. Límites por plan (precios y límites a definir). |
| Creación de la web | Asistida por detoque en v1. Autoservicio más adelante. |
| Botones administrables | Accesos de la ficha pública + CTAs internos de la web + override por punto detoque. |
| Diseño | Plantillas base + personalización. Registry de plantillas por rubro (3-4 iniciales). |
| Edición del tenant | Textos, imágenes, logo, colores y visibilidad de secciones. |
| Edición restringida | Estructura y código no se editan por el tenant; la tipografía y los tokens visuales se eligen entre presets controlados por detoque. |
| Publicación | Borrador y publicado, historial de versiones y aprobación de detoque antes de publicar. |
| Marca detoque | Visible en START; removible en PRO y BUSINESS. |
| SEO | Requerido para webs públicas. En producción se implementa con Astro. |
| Analítica Toque/QR | Visitas y clics por punto, con atribución por tag. |

## 3. Decisiones de arquitectura

| Tema | Decisión |
| --- | --- |
| Ruteo público v1 | `/b/:slug` y `/b/:slug?p=:point` (menor esfuerzo). |
| Dominios | Fase 3: subdominios `{tenant}.detoque.ar` y dominio propio en PRO/BUSINESS con SSL automático. |
| URL de los tags | URL corta estable `detoque.ar/t/:code` con redirect. Los tags no dependen del dominio del tenant. |
| Hosting | A definir. El plan se mantiene agnóstico. |
| Base de datos | v1 demo: `localStorage`. Fase 2: SQLite local vía API. Producción: Postgres compartido con `tenantId`. |
| Backend | Express 5 + Prisma. |
| Frontend | React + Vite para dashboard y demo. Astro para webs públicas en producción. |
| Auth | Email/contraseña, recuperación, invitaciones y roles: superadmin, dueño y editor. |
| Panel de plataforma | Separado (`admin.detoque.ar`): tenants, dominios, planes, leads, aprobaciones y facturación. |
| Puntos detoque | detoque compra, graba y envía los tags. |
| Backup y legales | Backups y exportación por tenant. Cumplimiento Ley 25.326. |

## 4. Modelo de datos objetivo

Entidades principales (Fase 2/3):

- `User`: cuenta de acceso.
- `Membership`: vínculo usuario ↔ negocio con rol (dueño, editor).
- `Business` (tenant): datos del negocio, plan, estado, slug.
- `Site`: configuración publicada del sitio (plantilla, marca, secciones).
- `SiteVersion`: snapshot del sitio para historial y revertir.
- `SiteDraft`: borrador editable del sitio.
- `Point`: punto detoque/QR con `code` público y overrides de contenido.
- `Media`: imágenes y logos (Fase 1: URL; Fase 2: storage).
- `Order`, `Feedback`, `Event`, `Lead`, `AuditLog`: operación y analítica.

Forma del sitio en v1:

```json
{
  "template": "gastronomia",
  "logoUrl": "",
  "heroImage": "",
  "hideBrand": false,
  "sections": {
    "hero": { "visible": true, "title": "", "subtitle": "" },
    "actions": { "visible": true, "title": "" },
    "catalog": { "visible": true, "title": "Menú", "hint": "" },
    "promos": { "visible": true, "title": "Promos de hoy" },
    "testimonials": { "visible": true, "title": "Experiencias de clientes" },
    "location": { "visible": true, "title": "Dónde encontrarnos" },
    "cta": { "visible": true, "title": "", "text": "", "buttonLabel": "", "buttonHref": "" },
    "footer": { "visible": true, "text": "" }
  },
  "actions": [
    { "type": "whatsapp", "label": "WhatsApp", "hint": "Escribinos", "visible": true }
  ]
}
```

## 5. Plan por fases

### Fase 0 — Base documental (actual)

- Documentar decisiones y fases en `docs/PLAN.md`.
- Dejar como `TBD` explícito: precios, límites por plan y hosting.

### Fase 1 — Demo v1: sitios administrables

Objetivo: demo completa para mostrar a clientes, sin infraestructura cloud.

- Registry de plantillas por rubro (gastronomía, educación, servicios).
- Editor de sitio por secciones con borrador, publicado, historial y aprobación simulada.
- Botones administrables con override por punto detoque.
- Marca detoque removible según plan.
- URL corta interna `/t/:code` con redirect.
- Persistencia: `localStorage`.
- Ruteo: `/b/:slug`.

Criterios de aceptación:

- Cambiar plantilla actualiza la estética y los textos por defecto sin romper el contenido.
- El dueño guarda un borrador, lo envía a revisión y lo publica; la web pública refleja lo publicado.
- Se puede revertir a una versión anterior.
- Cada punto detoque puede personalizar al menos un botón.
- START muestra la marca; PRO/BUSINESS permite ocultarla.
- `/t/:code` abre la web correcta con el punto correcto.

### Fase 2 — Backend local real (SQLite + Prisma)

- Extender schema con Site, SiteVersion, Membership, Media, Order y Feedback.
- Auth JWT, roles e invitaciones.
- CRUD de sitio, puntos y contenido; subida de imágenes local.
- Migrar el store del frontend al API manteniendo la demo.
- Panel de plataforma básico y aprobación de publicaciones.

### Fase 3 — Producción multi-tenant

- Postgres y migraciones.
- Webs públicas en Astro con SEO por tenant (title, OG, sitemap, JSON-LD LocalBusiness).
- Subdominios `{tenant}.detoque.ar`; dominio propio PRO/BUSINESS con verificación y SSL.
- URL estable `detoque.ar/t/:code`, atribución y retención de analítica.
- Hosting, backups y exportación de datos.

### Fase 4 — Comercial

- Límites de planes aplicados por backend.
- Onboarding asistido, facturación ARS y estados de cuenta.
- Legales, privacidad y baja con borrado de datos.

## 6. Decisiones pendientes (TBD)

1. Precios, setup y límites exactos por plan.
2. Hosting definitivo y región.
3. Cantidad esperada de tenants a 6/12/24 meses.
4. Proveedor de email transaccional y de facturación.
5. Alcance de pagos online (Mercado Pago / Stripe).
