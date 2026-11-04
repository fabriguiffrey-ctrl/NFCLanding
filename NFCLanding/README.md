# NFC Landing

Primera versión demo de una plataforma NFC para negocios. Incluye el sitio comercial, la página pública que abre el cliente al acercar el celular y un dashboard para el dueño del negocio.

## Demo

- Sitio comercial: `/`
- Página pública del negocio: `/b/cafe-central?p=mesa-1`
- Login del dashboard: `/login`
- Dashboard: `/dashboard`

Credenciales del demo (cualquier email y contraseña funcionan):

```text
demo@nfc.app
demo
```

## Qué incluye

- Página pública mobile-first con accesos a WhatsApp, Instagram, reseñas, menú, ubicación y llamada.
- Registro de visitas y clics por punto NFC/QR.
- Dashboard con métricas, gráfico por día, acciones más usadas, ranking de puntos y actividad reciente.
- Administración de puntos NFC/QR: crear, activar/desactivar, copiar enlace, probar y eliminar.
- Editor de contenido: datos del negocio, color de marca, menú y promociones.
- Persistencia en `localStorage` (demo sin backend).

## Scripts

```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
```

## Notas de despliegue

Al usar rutas limpias con React Router, el hosting necesita devolver `index.html` para cualquier ruta (SPA fallback). En Vercel/Netlify/GitHub Pages hay que configurar ese rewrite para que funcionen enlaces como `/b/cafe-central`.
