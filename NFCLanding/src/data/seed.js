import { createSiteConfig } from "./templates";

export const DEMO_SLUG = "cafe-central";
export const CELSIUS_SLUG = "celsius-instituto";
export const DEMO_EMAIL = "demo@detoque.app";
export const DEMO_PASSWORD = "demo";
export const DEMO_BRAND = "#b4552d";
export const CELSIUS_BRAND = "#3d3dc1";

export const CLICK_TYPES = [
  "whatsapp",
  "instagram",
  "review",
  "menu",
  "location",
  "call",
];

const DAY = 24 * 60 * 60 * 1000;

const CAFE_POINTS = [
  {
    id: "mesa-1",
    name: "Mesa 1",
    type: "TOQUE",
    location: "Salón principal",
    active: true,
    weight: 3,
  },
  {
    id: "mesa-2",
    name: "Mesa 2",
    type: "TOQUE",
    location: "Salón principal",
    active: true,
    weight: 3,
  },
  {
    id: "mostrador",
    name: "Mostrador",
    type: "QR",
    location: "Entrada",
    active: true,
    weight: 2,
  },
  {
    id: "recepcion",
    name: "Recepción",
    type: "TOQUE",
    location: "Hall de entrada",
    active: true,
    weight: 2,
  },
  {
    id: "terraza",
    name: "Terraza",
    type: "TOQUE",
    location: "Patio exterior",
    active: true,
    weight: 2,
  },
  {
    id: "vitrina",
    name: "Vitrina",
    type: "QR",
    location: "Frente del local",
    active: false,
    weight: 1,
  },
];

const CELSIUS_POINTS = [
  {
    id: "aula-1",
    name: "Aula 1",
    type: "TOQUE",
    location: "Sede Centro",
    active: true,
    weight: 3,
  },
  {
    id: "aula-2",
    name: "Aula 2",
    type: "TOQUE",
    location: "Sede Centro",
    active: true,
    weight: 3,
  },
  {
    id: "recepcion-celsius",
    name: "Recepción",
    type: "QR",
    location: "Sede Centro",
    active: true,
    weight: 2,
  },
  {
    id: "biblioteca",
    name: "Biblioteca",
    type: "TOQUE",
    location: "Sede Norte",
    active: true,
    weight: 2,
  },
  {
    id: "hall-celsius",
    name: "Hall de entrada",
    type: "TOQUE",
    location: "Sede Norte",
    active: true,
    weight: 2,
  },
  {
    id: "vitrina-celsius",
    name: "Vitrina",
    type: "QR",
    location: "Frente de la sede",
    active: false,
    weight: 1,
  },
];

const CAFE_BUSINESS = {
  slug: DEMO_SLUG,
  name: "Café Central",
  category: "Cafetería de especialidad",
  tagline: "El mejor café de la ciudad, a un toque.",
  description:
    "Café de especialidad, pastelería artesanal y un espacio pensado para quedarte un rato más.",
  logoEmoji: "☕",
  brandColor: DEMO_BRAND,
  brandDark: "#2a1710",
  theme: "cafe",
  phone: "+54 9 11 5555-1234",
  whatsapp: "5491155551234",
  instagram: "cafecentral",
  address: "Av. Corrientes 1234, CABA",
  hours: "Lun a Dom · 8:00 a 20:00",
  reviewUrl:
    "https://www.google.com/maps/search/?api=1&query=cafe+central+buenos+aires",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=cafe+central+buenos+aires",
  menuTitle: "Menú",
  menuAction: "Ver menú",
  menuHint: "Productos y precios",
  promoTitle: "Promos de hoy",
  plan: "PRO",
  siteTemplate: "gastronomia",
  commerceEnabled: true,
  fulfillmentModes: ["pickup", "delivery"],
  feedbackEnabled: true,
  feedbackTitle: "Contanos tu experiencia en Café Central",
  menu: [
    {
      id: "m1",
      name: "Espresso",
      description: "Blend de la casa, notas a chocolate.",
      price: "$2.800",
    },
    {
      id: "m2",
      name: "Flat white",
      description: "Doble espresso con leche texturizada.",
      price: "$3.600",
    },
    {
      id: "m3",
      name: "Cold brew",
      description: "Extracción en frío de 18 horas.",
      price: "$4.200",
    },
    {
      id: "m4",
      name: "Medialuna de manteca",
      description: "Recién horneada, receta de la casa.",
      price: "$1.900",
    },
  ],
  promos: [
    {
      id: "p1",
      title: "2x1 después de las 18 h",
      detail: "En todos los cafés de filtro.",
    },
    {
      id: "p2",
      title: "Postre + café",
      detail: "10% off mostrando esta pantalla.",
    },
  ],
};

const CELSIUS_BUSINESS = {
  slug: CELSIUS_SLUG,
  name: "Instituto Celsius",
  category: "Instituto de oficios",
  tagline: "Formación que cambia tu vida.",
  description:
    "Cursos presenciales y online con certificación, acompañamiento docente y salida laboral.",
  logoEmoji: "🎓",
  brandColor: CELSIUS_BRAND,
  brandDark: "#2d2d47",
  brandAccent: "#00aee7",
  theme: "academia",
  phone: "+54 9 11 5555-9876",
  whatsapp: "5491155559876",
  instagram: "institutocelsius",
  address: "Av. Rivadavia 5678, CABA",
  hours: "Lun a Vie · 9:00 a 21:00",
  reviewUrl:
    "https://www.google.com/maps/search/?api=1&query=instituto+celsius+buenos+aires",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=instituto+celsius+buenos+aires",
  menuTitle: "Cursos destacados",
  menuAction: "Ver cursos",
  menuHint: "Catálogo y duración",
  promoTitle: "Inscripción abierta",
  plan: "PRO",
  siteTemplate: "educacion",
  commerceEnabled: false,
  fulfillmentModes: ["pickup"],
  feedbackEnabled: true,
  feedbackTitle: "Contanos tu experiencia en Instituto Celsius",
  menu: [
    {
      id: "c1",
      name: "Marketing digital",
      description: "Redes, contenido y campañas. 8 semanas.",
      price: "Desde $45.000",
    },
    {
      id: "c2",
      name: "Diseño UX/UI",
      description: "Investigación, prototipos y portafolio. 12 semanas.",
      price: "Desde $68.000",
    },
    {
      id: "c3",
      name: "Administración de empresas",
      description: "Gestión, costos y liderazgo. 6 meses.",
      price: "Desde $52.000",
    },
    {
      id: "c4",
      name: "Inglés para el trabajo",
      description: "Niveles A1 a B2, presencial u online.",
      price: "Desde $28.000",
    },
  ],
  promos: [
    {
      id: "cp1",
      title: "Matrícula sin cargo",
      detail: "Inscribiéndote antes del 30 de este mes.",
    },
    {
      id: "cp2",
      title: "10% off en cursos online",
      detail: "Para nuevos alumnos.",
    },
  ],
};

function uid(prefix = "id") {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

function pickPoint(points) {
  const total = points.reduce((sum, point) => sum + point.weight, 0);
  let target = Math.random() * total;
  for (const point of points) {
    target -= point.weight;
    if (target <= 0) return point;
  }
  return points[0];
}

function pickType() {
  const roll = Math.random();
  if (roll < 0.3) return "whatsapp";
  if (roll < 0.5) return "instagram";
  if (roll < 0.7) return "review";
  if (roll < 0.85) return "menu";
  if (roll < 0.95) return "location";
  return "call";
}

function generateEvents(points, businessId) {
  const events = [];
  const now = Date.now();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let day = 29; day >= 0; day -= 1) {
    const dayStart = today.getTime() - day * DAY;
    const dayEnd = day === 0 ? now : dayStart + DAY - 1;
    const growth = 0.65 + ((29 - day) / 29) * 0.75;
    const count = Math.round((18 + Math.random() * 26) * growth);

    for (let index = 0; index < count; index += 1) {
      const point = pickPoint(points);
      const isClick = Math.random() < 0.38;
      const ts = Math.round(dayStart + Math.random() * (dayEnd - dayStart));

      events.push({
        id: uid("ev"),
        businessId,
        pointId: point.id,
        type: isClick ? pickType() : "view",
        ts,
        device: Math.random() < 0.72 ? "mobile" : "desktop",
      });
    }
  }

  return events.sort((a, b) => b.ts - a.ts);
}

function serializePoints(points, businessId) {
  return points.map(({ weight: _weight, ...point }) => ({
    ...point,
    businessId,
    code: point.code || `${businessId}-${point.id}`,
    overrides: point.overrides || { actions: {} },
  }));
}

function withSite(business) {
  const site = createSiteConfig(business.siteTemplate, business);
  return {
    ...business,
    publishStatus: "published",
    site,
    siteDraft: JSON.parse(JSON.stringify(site)),
    siteVersions: [],
  };
}

export function createSeedData() {
  const now = Date.now();
  const minutes = (value) => value * 60 * 1000;

  return {
    revision: 0,
    activeSlug: DEMO_SLUG,
    businesses: [
      withSite(JSON.parse(JSON.stringify(CAFE_BUSINESS))),
      withSite(JSON.parse(JSON.stringify(CELSIUS_BUSINESS))),
    ],
    points: [
      ...serializePoints(CAFE_POINTS, DEMO_SLUG),
      ...serializePoints(CELSIUS_POINTS, CELSIUS_SLUG),
    ],
    orders: [
      {
        id: "ord-demo-1",
        businessId: DEMO_SLUG,
        pointId: "mesa-2",
        number: 2,
        items: [
          {
            menuItemId: "m2",
            name: "Flat white",
            price: "$3.600",
            priceCents: 360000,
            qty: 2,
            totalCents: 720000,
          },
        ],
        totalCents: 720000,
        total: "$7.200",
        fulfillment: "pickup",
        status: "preparing",
        statusMessage: "Estamos preparando tu pedido.",
        customerName: "Lucía",
        customerPhone: "",
        address: "",
        note: "Sin azúcar, por favor.",
        createdAt: now - minutes(18),
        updatedAt: now - minutes(10),
        statusHistory: [
          {
            status: "pending",
            message: "Recibimos tu pedido. En breve comenzamos a prepararlo.",
            ts: now - minutes(18),
          },
          {
            status: "preparing",
            message: "Estamos preparando tu pedido.",
            ts: now - minutes(10),
          },
        ],
      },
      {
        id: "ord-demo-2",
        businessId: DEMO_SLUG,
        pointId: "terraza",
        number: 3,
        items: [
          {
            menuItemId: "m4",
            name: "Medialuna de manteca",
            price: "$1.900",
            priceCents: 190000,
            qty: 3,
            totalCents: 570000,
          },
          {
            menuItemId: "m1",
            name: "Espresso",
            price: "$2.800",
            priceCents: 280000,
            qty: 1,
            totalCents: 280000,
          },
        ],
        totalCents: 850000,
        total: "$8.500",
        fulfillment: "delivery",
        status: "on_the_way",
        statusMessage: "Tu pedido salió y está en camino.",
        customerName: "Martín",
        customerPhone: "11 5555 2222",
        address: "Av. Callao 456, 3º B",
        note: "",
        createdAt: now - minutes(35),
        updatedAt: now - minutes(5),
        statusHistory: [
          {
            status: "pending",
            message: "Recibimos tu pedido. En breve comenzamos a prepararlo.",
            ts: now - minutes(35),
          },
          {
            status: "preparing",
            message: "Estamos preparando tu pedido.",
            ts: now - minutes(20),
          },
          {
            status: "on_the_way",
            message: "Tu pedido salió y está en camino.",
            ts: now - minutes(5),
          },
        ],
      },
    ],
    feedback: [
      {
        id: "fb-demo-1",
        businessId: DEMO_SLUG,
        name: "Sofía",
        rating: 5,
        message: "El flat white estaba increíble y la atención fue muy buena.",
        published: true,
        createdAt: now - 1000 * 60 * 60 * 20,
      },
      {
        id: "fb-demo-2",
        businessId: DEMO_SLUG,
        name: "Pedro",
        rating: 4,
        message: "Rico café. Me gustaría que abran un poco más temprano.",
        published: false,
        createdAt: now - 1000 * 60 * 60 * 5,
      },
    ],
    events: [
      ...generateEvents(CAFE_POINTS, DEMO_SLUG),
      ...generateEvents(CELSIUS_POINTS, CELSIUS_SLUG),
    ].sort((a, b) => b.ts - a.ts),
  };
}
