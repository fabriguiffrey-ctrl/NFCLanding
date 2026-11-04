export const DEMO_SLUG = "cafe-central";
export const DEMO_EMAIL = "demo@nfc.app";
export const DEMO_PASSWORD = "demo";

export const CLICK_TYPES = [
  "whatsapp",
  "instagram",
  "review",
  "menu",
  "location",
  "call",
];

const DAY = 24 * 60 * 60 * 1000;

const POINTS = [
  {
    id: "mesa-1",
    name: "Mesa 1",
    type: "NFC",
    location: "Salón principal",
    active: true,
    weight: 3,
  },
  {
    id: "mesa-2",
    name: "Mesa 2",
    type: "NFC",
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
    type: "NFC",
    location: "Hall de entrada",
    active: true,
    weight: 2,
  },
  {
    id: "terraza",
    name: "Terraza",
    type: "NFC",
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

const BUSINESS = {
  slug: DEMO_SLUG,
  name: "Café Central",
  category: "Cafetería de especialidad",
  tagline: "El mejor café de la ciudad, a un toque.",
  description:
    "Café de especialidad, pastelería artesanal y un espacio pensado para quedarte un rato más.",
  logoEmoji: "☕",
  brandColor: "#7a3dcf",
  phone: "+54 9 11 5555-1234",
  whatsapp: "5491155551234",
  instagram: "cafecentral",
  address: "Av. Corrientes 1234, CABA",
  hours: "Lun a Dom · 8:00 a 20:00",
  reviewUrl:
    "https://www.google.com/maps/search/?api=1&query=cafe+central+buenos+aires",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=cafe+central+buenos+aires",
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

function uid(prefix = "id") {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

function pickPoint() {
  const total = POINTS.reduce((sum, point) => sum + point.weight, 0);
  let target = Math.random() * total;
  for (const point of POINTS) {
    target -= point.weight;
    if (target <= 0) return point;
  }
  return POINTS[0];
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

function generateEvents() {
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
      const point = pickPoint();
      const isClick = Math.random() < 0.38;
      const ts = Math.round(dayStart + Math.random() * (dayEnd - dayStart));

      events.push({
        id: uid("ev"),
        pointId: point.id,
        type: isClick ? pickType() : "view",
        ts,
        device: Math.random() < 0.72 ? "mobile" : "desktop",
      });
    }
  }

  return events.sort((a, b) => b.ts - a.ts);
}

export function createSeedData() {
  return {
    revision: 0,
    business: JSON.parse(JSON.stringify(BUSINESS)),
    points: POINTS.map(({ weight: _weight, ...point }) => ({ ...point })),
    events: generateEvents(),
  };
}
