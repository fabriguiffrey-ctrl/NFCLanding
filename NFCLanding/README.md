# detoque.

Landing y demo de **detoque**, una plataforma Toque y QR para negocios. Incluye el sitio comercial, la página pública que abre el cliente al acercar el celular y un dashboard para el dueño del negocio.

## Demo

- Sitio comercial: `/`
- Demo Café Central: `/b/cafe-central?p=mesa-1`
- Demo Instituto Celsius: `/b/celsius-instituto?p=aula-1`
- URL corta de tag: `/t/:code` (redirige a la web y al punto correcto)
- Login del dashboard: `/login`
- Dashboard: `/dashboard` (permite cambiar entre ambos negocios)

Credenciales del seed del backend (requieren `npm run dev` con la API activa):

```text
Admin:    admin@detoque.app     / admin123   (superadmin)
Café:     demo@detoque.app      / demo       (Café Central)
Celsius:  celsius@detoque.app   / demo       (Instituto Celsius)
```

## Qué incluye

- Dos demos con identidad propia: Café Central (gastronomía) e Instituto Celsius (educación).
- Página pública mobile-first 100% enfocada en el cliente: accesos a WhatsApp, Instagram, reseñas, catálogo, ubicación y llamada. Sin datos ni enlaces administrativos.
- Carrito de compra persistente por negocio, checkout con retiro en mostrador o delivery y seguimiento del último pedido.
- Formulario de experiencias (estrellas + comentario) y testimonios publicados por el negocio.
- Registro de visitas y clics por punto detoque/QR, separado por negocio.
- Dashboard con métricas, gráfico por día, acciones más usadas, ranking de puntos y actividad reciente.
- Administración de pedidos en vivo: filtros por estado y modo, avance de estados y mensaje editable para el cliente.
- Moderación de experiencias: publicar, despublicar o eliminar.
- Administración de puntos detoque/QR: crear, activar/desactivar, copiar enlace, probar y eliminar.
- Editor de contenido por negocio: datos, color de marca, catálogo, promociones, compra/carrito, modos de entrega y formulario de experiencias.
- Editor de sitio por secciones: plantillas por rubro, portada, accesos, catálogo, promos, experiencias, ubicación, CTA y pie.
- Borrador/publicado con historial de versiones, aprobación simulada y restauración.
- Botones administrables con personalización por punto detoque/QR.
- Marca detoque removible en planes PRO y BUSINESS.
- Biblioteca de imágenes por negocio: logo, portada y archivos extra se guardan en `server/uploads/<businessId>/` y se sirven en `/api/uploads/...`. Todos los planes incluyen **5 imágenes**; el cupo se puede ampliar con costo (`extraImageSlots`) y desde el editor se puede solicitar la ampliación.
- URL corta estable de tags: `/t/:code`.
- Persistencia en `localStorage` (demo sin backend) y sincronización entre pestañas del mismo navegador con `storage` + `BroadcastChannel`.

## Flujos de la demo

### Cliente

1. Abre `/b/cafe-central?p=mesa-1`.
2. Agrega productos al carrito (persiste aunque recargue).
3. Elige retiro en mostrador o delivery, completa nombre/dirección/nota y confirma.
4. Ve el número de pedido y sigue el estado con el mensaje del negocio.
5. Puede dejar su experiencia con estrellas y comentario.

### Tenant

1. Entra a `/login` y luego a `/dashboard`.
2. Administra pedidos en `/dashboard/pedidos` (pendiente → preparando → listo/en camino → entregado, o cancelar).
3. Edita el sitio en `/dashboard/sitio`: plantilla, secciones, botones, borrador y publicación.
4. Cambia el mensaje que verá el cliente al actualizar el estado.
5. Publica o despublica experiencias en `/dashboard/experiencias`.
6. Configura compra, modos de entrega y experiencias en `/dashboard/contenido`.

> El tiempo real funciona entre pestañas del mismo navegador. Para clientes en otros dispositivos hará falta conectar el backend (Fase 3).

## Backend

El backend vive en `server/` y usa Express 5 + Prisma 7 + SQLite.

```bash
cp server/.env.example server/.env
npm install
npm run db:setup
npm run dev
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:4000`
- Healthcheck: `http://localhost:4000/api/health`
- Base local: `server/prisma/dev.db`
- Imágenes subidas: `server/uploads/<businessId>/` (configurable con `UPLOAD_DIR`, servidas en `/api/uploads/...`; máx. 4 MB, PNG/JPG/WEBP/GIF; cupo base de 5 por negocio, ampliable con costo)

Credenciales del seed:

```text
Admin: admin@detoque.app / admin123
Dueño: demo@detoque.app / demo
```

### API

Todas las rutas protegidas esperan `Authorization: Bearer <token>`.

```text
POST   /api/auth/login                 → { token, user }
GET    /api/auth/me

GET    /api/businesses                 (admin: todos; dueño: propios)
POST   /api/businesses
GET    /api/businesses/:id
PATCH  /api/businesses/:id
DELETE /api/businesses/:id             (solo admin)

GET    /api/businesses/:id/points
POST   /api/businesses/:id/points
PATCH  /api/points/:pointId
DELETE /api/points/:pointId

GET    /api/businesses/:id/site
PUT    /api/businesses/:id/site        (borrador)
POST   /api/businesses/:id/site/publish
GET    /api/businesses/:id/site/versions
POST   /api/businesses/:id/site/versions/:versionId/restore

GET    /api/businesses/:id/orders
GET    /api/orders/:orderId
PATCH  /api/orders/:orderId/status

GET    /api/businesses/:id/feedback
PATCH  /api/feedback/:feedbackId
DELETE /api/feedback/:feedbackId
```

Rutas públicas (sin token):

```text
GET    /api/public/businesses/:slug
POST   /api/public/businesses/:slug/events
POST   /api/public/businesses/:slug/orders
GET    /api/public/businesses/:slug/orders/:orderId
POST   /api/public/businesses/:slug/feedback
GET    /api/public/tags/:code
```

> El frontend todavía usa `localStorage`. La conexión al API se hace en la Fase 3.

## Scripts

```bash
npm install          # instala frontend y workspace del backend
npm run dev          # Vite + API en paralelo
npm run dev:web      # solo Vite
npm run dev:api      # solo API con tsx watch
npm run db:generate  # genera el cliente de Prisma
npm run db:migrate   # aplica migraciones de Prisma
npm run db:seed      # carga datos demo
npm run db:setup     # generate + migrate + seed
npm run db:studio    # abre Prisma Studio
npm run lint
npm run build        # build del frontend
npm run build:api    # build del backend
npm run preview
```

## Notas de despliegue

Al usar rutas limpias con React Router, el hosting necesita devolver `index.html` para cualquier ruta (SPA fallback). En Vercel/Netlify/GitHub Pages hay que configurar ese rewrite para que funcionen enlaces como `/b/cafe-central`.
