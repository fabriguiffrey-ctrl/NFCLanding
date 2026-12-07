const DAY = 24 * 60 * 60 * 1000;

export const EVENT_META = {
  view: { label: "Visitó la página", kind: "view" },
  whatsapp: { label: "Abrió WhatsApp", kind: "click" },
  instagram: { label: "Abrió Instagram", kind: "click" },
  review: { label: "Dejó una reseña", kind: "click" },
  menu: { label: "Vio el menú", kind: "click" },
  location: { label: "Abrió la ubicación", kind: "click" },
  call: { label: "Llamó al negocio", kind: "click" },
  order: { label: "Hizo un pedido", kind: "click" },
  feedback: { label: "Dejó una experiencia", kind: "click" },
  course_cta: { label: "Se quiso inscribir", kind: "click" },
};

export function eventLabel(type) {
  return EVENT_META[type]?.label || "Interacción";
}

export function isClickEvent(type) {
  return type !== "view";
}

export function startOfDay(timestamp) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function dayKey(timestamp) {
  const date = new Date(timestamp);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function shortDate(timestamp) {
  return new Date(timestamp).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
  });
}

export function formatNumber(value) {
  return new Intl.NumberFormat("es-AR").format(value);
}

export function relativeTime(timestamp) {
  const diff = Date.now() - timestamp;
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return "ahora";
  if (minutes < 60) return `hace ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `hace ${hours} h`;
  const days = Math.round(hours / 24);
  if (days < 30) return `hace ${days} d`;
  return shortDate(timestamp);
}

export function buildDailySeries(events, days) {
  const today = startOfDay(Date.now());
  const series = [];

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const timestamp = today - offset * DAY;
    series.push({
      key: dayKey(timestamp),
      date: timestamp,
      total: 0,
      views: 0,
      clicks: 0,
    });
  }

  const index = new Map(series.map((item) => [item.key, item]));

  events.forEach((event) => {
    const bucket = index.get(dayKey(event.ts));
    if (!bucket) return;
    bucket.total += 1;
    if (event.type === "view") bucket.views += 1;
    else bucket.clicks += 1;
  });

  return series;
}

export function getMetrics(events, points, days = 7) {
  const today = startOfDay(Date.now());
  const periodStart = today - (days - 1) * DAY;
  const previousStart = periodStart - days * DAY;

  const current = events.filter((event) => event.ts >= periodStart);
  const previous = events.filter(
    (event) => event.ts >= previousStart && event.ts < periodStart
  );

  const views = current.filter((event) => event.type === "view").length;
  const clicks = current.length - views;

  const previousTotal = previous.length;
  const change = previousTotal
    ? Math.round(((current.length - previousTotal) / previousTotal) * 100)
    : null;

  const pointsById = new Map(points.map((point) => [point.id, point]));
  const perPoint = new Map();

  current.forEach((event) => {
    const key = event.pointId || "directo";
    perPoint.set(key, (perPoint.get(key) || 0) + 1);
  });

  const topPoints = [...perPoint.entries()]
    .map(([id, total]) => ({
      id,
      total,
      name: pointsById.get(id)?.name || "Acceso directo",
      type: pointsById.get(id)?.type || "Link",
      active: pointsById.get(id)?.active ?? true,
    }))
    .sort((a, b) => b.total - a.total);

  const clickBreakdown = Object.entries(
    current.reduce((acc, event) => {
      if (event.type === "view") return acc;
      acc[event.type] = (acc[event.type] || 0) + 1;
      return acc;
    }, {})
  )
    .map(([type, total]) => ({ type, total }))
    .sort((a, b) => b.total - a.total);

  return {
    days,
    total: current.length,
    views,
    clicks,
    change,
    activePoints: points.filter((point) => point.active).length,
    totalPoints: points.length,
    topPoints,
    clickBreakdown,
    series: buildDailySeries(current, days),
  };
}
