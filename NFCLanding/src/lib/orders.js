export const ORDER_STATUS = {
  pending: {
    label: "En espera",
    short: "En espera",
    message: "Recibimos tu pedido. En breve comenzamos a prepararlo.",
  },
  preparing: {
    label: "En preparación",
    short: "Preparando",
    message: "Estamos preparando tu pedido.",
  },
  ready: {
    label: "Para retirar",
    short: "Listo",
    message: "Tu pedido está listo para retirar en el mostrador.",
  },
  on_the_way: {
    label: "En camino",
    short: "En camino",
    message: "Tu pedido salió y está en camino.",
  },
  delivered: {
    label: "Entregado",
    short: "Entregado",
    message: "¡Entregado! Gracias por tu compra.",
  },
  cancelled: {
    label: "Cancelado",
    short: "Cancelado",
    message: "Tu pedido fue cancelado. Escribinos si necesitás ayuda.",
  },
};

export const ORDER_STATUS_ORDER = [
  "pending",
  "preparing",
  "ready",
  "on_the_way",
  "delivered",
  "cancelled",
];

export const PAYMENT_STATUS = {
  unpaid: {
    label: "Sin pagar",
    short: "Sin pagar",
    tone: "pending",
  },
  pending: {
    label: "Pago pendiente",
    short: "Pendiente",
    tone: "pending",
  },
  pending_coordination: {
    label: "Coordinar pago",
    short: "Coordinar",
    tone: "pending",
  },
  pending_verification: {
    label: "Pago a verificar",
    short: "Verificar",
    tone: "pending",
  },
  paid: {
    label: "Pagado",
    short: "Pagado",
    tone: "paid",
  },
  failed: {
    label: "Pago rechazado",
    short: "Rechazado",
    tone: "failed",
  },
  refunded: {
    label: "Reembolsado",
    short: "Reembolsado",
    tone: "refunded",
  },
  not_required: {
    label: "Sin cobro",
    short: "Sin cobro",
    tone: "muted",
  },
};

export const PAYMENT_METHOD = {
  cash: "Efectivo",
  transfer: "Transferencia",
  mercadopago: "Mercado Pago",
  coordinate: "A coordinar",
  other: "Otro",
};

export const FULFILLMENT_MODE = {
  pickup: { label: "Retiro en mostrador", short: "Mostrador" },
  delivery: { label: "Envío a domicilio", short: "Delivery" },
};

export const PICKUP_FLOW = ["pending", "preparing", "ready", "delivered"];
export const DELIVERY_FLOW = [
  "pending",
  "preparing",
  "on_the_way",
  "delivered",
];

export const CART_KEY_PREFIX = "detoque-cart-v1:";
export const LAST_ORDER_KEY_PREFIX = "detoque-last-order-v1:";

export function statusLabel(status) {
  return ORDER_STATUS[status]?.label || "En espera";
}

export function statusMessageTemplate(status) {
  return ORDER_STATUS[status]?.message || "";
}

export function flowFor(fulfillment) {
  return fulfillment === "delivery" ? DELIVERY_FLOW : PICKUP_FLOW;
}

export function nextStatuses(order) {
  if (!order) return [];
  if (order.status === "cancelled" || order.status === "delivered") return [];

  const flow = flowFor(order.fulfillment);
  const index = flow.indexOf(order.status);
  const next = index >= 0 ? flow[index + 1] : null;

  return [next, "cancelled"].filter(Boolean);
}

export function availableStatuses(fulfillment) {
  return fulfillment === "delivery"
    ? DELIVERY_FLOW.filter((status) => status !== "pending")
    : PICKUP_FLOW.filter((status) => status !== "pending");
}

export function requiresDeliveryData(fulfillment) {
  return fulfillment === "delivery";
}

export function parsePriceToCents(price) {
  if (typeof price === "number" && Number.isFinite(price)) {
    return Math.round(price * 100);
  }

  const raw = String(price || "");
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return 0;

  return Number.parseInt(digits, 10) * 100;
}

export function formatCurrency(cents) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format((Number(cents) || 0) / 100);
}

export function resolveCartLines(cart, menu) {
  const menuById = new Map((menu || []).map((item) => [item.id, item]));

  return (cart?.items || [])
    .map((line) => {
      const item = menuById.get(line.menuItemId);
      if (!item) return null;
      const qty = Math.max(1, Number(line.qty) || 1);
      const priceCents = parsePriceToCents(item.price);

      return {
        menuItemId: item.id,
        name: item.name,
        price: item.price,
        priceCents,
        qty,
        totalCents: priceCents * qty,
      };
    })
    .filter(Boolean);
}

export function cartTotalCents(lines) {
  return lines.reduce((sum, line) => sum + line.totalCents, 0);
}

export function cartCount(cart) {
  return (cart?.items || []).reduce((sum, line) => sum + line.qty, 0);
}

export function emptyCart() {
  return { items: [], pointId: null, updatedAt: Date.now() };
}

export function cartStorageKey(slug) {
  return `${CART_KEY_PREFIX}${slug}`;
}

export function loadCart(slug) {
  if (!slug) return emptyCart();

  try {
    const parsed = JSON.parse(
      window.localStorage.getItem(cartStorageKey(slug)) || "null"
    );
    if (!parsed || !Array.isArray(parsed.items)) return emptyCart();
    return {
      items: parsed.items
        .map((line) => ({
          menuItemId: line.menuItemId,
          qty: Math.max(1, Number(line.qty) || 1),
        }))
        .filter((line) => Boolean(line.menuItemId)),
      pointId: parsed.pointId || null,
      updatedAt: parsed.updatedAt || Date.now(),
    };
  } catch {
    return emptyCart();
  }
}

export function saveCart(slug, cart) {
  if (!slug) return;
  try {
    window.localStorage.setItem(
      cartStorageKey(slug),
      JSON.stringify({ ...cart, updatedAt: Date.now() })
    );
  } catch {
    // Ignore storage quota errors in the demo.
  }
}

export function clearAllCarts() {
  try {
    const keys = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key && key.startsWith(CART_KEY_PREFIX)) keys.push(key);
    }
    keys.forEach((key) => window.localStorage.removeItem(key));
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key && key.startsWith(LAST_ORDER_KEY_PREFIX)) {
        window.localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage errors.
  }
}

export function lastOrderKey(slug) {
  return `${LAST_ORDER_KEY_PREFIX}${slug}`;
}

export function loadLastOrderId(slug) {
  try {
    return window.localStorage.getItem(lastOrderKey(slug)) || null;
  } catch {
    return null;
  }
}

export function saveLastOrderId(slug, orderId) {
  try {
    window.localStorage.setItem(lastOrderKey(slug), orderId);
  } catch {
    // Ignore storage errors.
  }
}

export function paymentStatusLabel(status) {
  return PAYMENT_STATUS[status]?.label || "Sin pagar";
}

export function paymentStatusTone(status) {
  return PAYMENT_STATUS[status]?.tone || "pending";
}

export function paymentMethodLabel(method) {
  return PAYMENT_METHOD[method] || "Sin definir";
}
