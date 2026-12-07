# Plan: Bloque de conversión de la landing NFC (1–4)

## Contexto

Landing React + Vite en `NFCLanding/NFCLanding/`. El usuario pidió mejorar el bloque de conversión:
1. Precios "Consultar" → precios editables con "desde".
2. Formulario que no funciona → envío por WhatsApp (`wa.me`) sin backend.
3. Sin prueba social → banda de métricas + testimonios (placeholders editables).
4. Sin FAQ → sección de objeciones con acordeón nativo (`<details>`).

Decisiones del usuario: WhatsApp wa.me para el formulario; precios placeholders editables.

## Archivos a modificar/crear

| Archivo | Acción |
|---|---|
| `NFCLanding/src/components/Pricing.jsx` | Editar: precios "desde" en array editable |
| `NFCLanding/src/components/ContactForm.jsx` | Editar: form state + submit a wa.me |
| `NFCLanding/src/components/SocialProof.jsx` | **Crear**: métricas + 3 testimonios |
| `NFCLanding/src/components/FAQ.jsx` | **Crear**: acordeón `<details>/<summary>` |
| `NFCLanding/src/App.jsx` | Editar: import + orden de secciones |
| `NFCLanding/src/styles/global.css` | Editar: estilos SocialProof y FAQ (BEM, mismas convenciones) |

## Cambios detallados

### 1. Pricing.jsx
- Arriba del componente, constante `PLANS` con datos editables:
  - START: `$25.000` ARS, nota "pago único · 1 punto NFC"
  - PRO: `$45.000` ARS, nota "pago único · desde 2 puntos" (destacado)
  - BUSINESS: se mantiene "A medida"
- `price` ahora es `{ from: true, amount: "$25.000" }` → render `Desde $25.000`
- Agregar línea `priceNote` debajo del monto (chica, muted) para clarificar qué incluye el precio.

### 2. ContactForm.jsx
- Estado con `useState` para los 5 campos + `status` (idle | error).
- Constante `WHATSAPP_NUMBER = "5491100000000"` (marcada como placeholder a editar).
- `onSubmit`: `preventDefault`, validación HTML (`required` en inputs), arma texto:
  ```
  Hola, quiero información sobre NFC.
  Nombre: ...
  Negocio: ...
  WhatsApp: ...
  Email: ...
  Necesito: ...
  ```
  y abre `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}` en `_blank`.
- Agregar `required` a nombre, negocio y WhatsApp; `aria-label` donde falte.
- El `<small>` de nota se mantiene; se agrega feedback visual simple (botón muestra "Abriendo WhatsApp…" breve).

### 3. SocialProof.jsx (nuevo)
- Sección `#confianza`, fondo blanco, va **entre Pricing y CTA** (refuerza decisión).
- Banda de 3 métricas (placeholders editables): "+50 negocios conectados", "+10.000 toques NFC", "★ 5.0 valoración".
- 3 testimonios en grid (nombre, negocio, texto placeholder claramente genérico, editable en array `TESTIMONIALS`).
- Estilo tarjeta consistente con `.service-card` / `.pricing-card`.

### 4. FAQ.jsx (nuevo)
- Sección `#faq`, va **entre CTA y ContactForm**.
- 6 preguntas con `<details>/<summary>` (accesible, cero JS):
  1. ¿Funciona en cualquier celular?
  2. ¿Mi cliente necesita instalar una app?
  3. ¿Qué pasa si el celular no tiene NFC?
  4. ¿Puedo cambiar la información después?
  5. ¿Cuánto tarda la implementación?
  6. ¿El QR también funciona por separado?
- Answers cortos (2–3 líneas) alineados al copy actual (voz rioplatense, "voseo").

### 5. App.jsx
- Orden nuevo: Navbar, Hero, HowItWorks, Services, UseCases, DashboardPreview, Pricing, **SocialProof**, CTA, **FAQ**, ContactForm, Footer.

### 6. global.css
- Agregar bloques `.social-proof`, `.metrics`, `.testimonials`, `.faq` siguiendo convenciones BEM existentes y variables (`--color-*`, `--radius-*`, `--shadow-*`).
- FAQ: `<details>` con border/radius igual a `.step`, `<summary>` con chevron CSS (`::after`), transición suave.
- Responsive: grids a 1 columna bajo 900px/600px como el resto.

## Verificación

1. `npm install && npm run build` en `NFCLanding/NFCLanding/` (o `npm run lint` con oxlint si está disponible).
2. `npm run dev` y revisar manualmente:
   - Precios "Desde $..." visibles en los 3 planes.
   - Formulario abre wa.me con mensaje completo (probar con número de prueba).
   - SocialProof y FAQ renderizan en el orden correcto.
   - Responsive < 900px y < 600px sin rotura.
3. Confirmar con el usuario qué número real y precios finales reemplazar en los placeholders.

## Fuera de alcance

- SEO/meta tags, paleta, iconos, menú móvil, animaciones (bloques 5–12 del análisis original).
- Backend real de email; el form solo deriva a WhatsApp por ahora.
