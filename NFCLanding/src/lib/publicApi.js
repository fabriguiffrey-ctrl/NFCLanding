import { getTemplate, normalizeSite } from "../data/templates.js";

const BASE = "/api/public";

async function request(path, { method = "GET", body, signal } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method,
    signal,
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const error = new Error(payload?.error || `Error ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return response.status === 204 ? null : response.json();
}

function parseJSON(value, fallback) {
  if (!value) return fallback;
  try {
    return typeof value === "string" ? JSON.parse(value) : value;
  } catch {
    return fallback;
  }
}

export async function getPublicBusiness(slug, signal) {
  const { business } = await request(`/businesses/${encodeURIComponent(slug)}`, {
    signal,
  });
  return business;
}

export async function getBusinessPage(slug, options = {}) {
  const { point, signal } = options;
  const query = point ? `?point=${encodeURIComponent(point)}` : "";
  const { business, site, feedback } = await request(
    `/businesses/${encodeURIComponent(slug)}${query}`,
    { signal }
  );

  const templateId =
    site?.template || business.siteTemplate || business.category || "gastronomia";
  const config = normalizeSite(site || { template: templateId }, business);

  return {
    business: {
      ...business,
      brandAccent: business.brandAccent || business.brandColor,
      fulfillmentModes: parseJSON(business.fulfillmentModes, ["pickup"]),
      points: business.points || [],
      config,
      template: getTemplate(config.template).id,
    },
    menu: (business.menuItems || [])
      .filter((item) => item.active)
      .map(({ id, name, description, price }) => ({
        id,
        name,
        description,
        price,
      })),
    promos: (business.promos || [])
      .filter((promo) => promo.active)
      .map(({ id, title, detail }) => ({ id, title, detail })),
    feedback: feedback || [],
  };
}

export async function getTag(code, signal) {
  return request(`/tags/${encodeURIComponent(code)}`, { signal });
}

export function trackEvent(slug, payload) {
  return request(`/businesses/${encodeURIComponent(slug)}/events`, {
    method: "POST",
    body: payload,
  }).catch(() => null);
}

export function placeOrder(slug, payload) {
  return request(`/businesses/${encodeURIComponent(slug)}/orders`, {
    method: "POST",
    body: payload,
  }).then((data) => data.order);
}

export function checkoutOrder(slug, orderId) {
  return request(
    `/businesses/${encodeURIComponent(slug)}/orders/${encodeURIComponent(
      orderId
    )}/checkout`,
    { method: "POST", body: {} }
  );
}

export function coordinateOrder(slug, orderId, message) {
  return request(
    `/businesses/${encodeURIComponent(slug)}/orders/${encodeURIComponent(
      orderId
    )}/coordinate`,
    { method: "POST", body: message ? { message } : {} }
  ).then((data) => data.order);
}

export function getOrder(slug, orderNumber) {
  return request(
    `/businesses/${encodeURIComponent(slug)}/orders/${encodeURIComponent(
      orderNumber
    )}`
  ).then((data) => data.order);
}

export function addFeedback(slug, payload) {
  return request(`/businesses/${encodeURIComponent(slug)}/feedback`, {
    method: "POST",
    body: payload,
  }).then((data) => data.feedback);
}
