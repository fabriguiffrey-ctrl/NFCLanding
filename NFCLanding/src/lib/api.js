const TOKEN_KEY = "detoque-api-token-v1";

export function getToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors (private mode, quota, etc).
  }
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error("No se pudo leer el archivo"));
    reader.readAsDataURL(file);
  });
}

function query(params) {
  if (!params) return "";
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, value);
    }
  });
  const text = search.toString();
  return text ? `?${text}` : "";
}

export async function apiFetch(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (response.status === 401) {
    setToken(null);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("detoque:unauthorized"));
    }
  }

  if (response.status === 204) return null;

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const error = new Error(data?.error || `Error ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  login: (email, password) =>
    apiFetch("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    }),
  me: () => apiFetch("/auth/me"),

  getBusiness: (businessId) => apiFetch(`/businesses/${businessId}`),
  updateBusiness: (businessId, patch) =>
    apiFetch(`/businesses/${businessId}`, { method: "PATCH", body: patch }),

  getOrders: (businessId, params) =>
    apiFetch(`/businesses/${businessId}/orders${query(params)}`),
  updateOrderStatus: (orderId, status, message) =>
    apiFetch(`/orders/${orderId}/status`, {
      method: "PATCH",
      body: message ? { status, message } : { status },
    }),
  recordOrderPayment: (orderId, payload) =>
    apiFetch(`/orders/${orderId}/payment`, {
      method: "POST",
      body: payload,
    }),

  getNotifications: (businessId, params) =>
    apiFetch(`/businesses/${businessId}/notifications${query(params)}`),
  readNotification: (notificationId) =>
    apiFetch(`/notifications/${notificationId}/read`, {
      method: "PATCH",
      body: {},
    }),
  readAllNotifications: (businessId) =>
    apiFetch(`/businesses/${businessId}/notifications/read-all`, {
      method: "POST",
      body: {},
    }),

  getMercadoPagoStatus: (businessId) =>
    apiFetch(`/payments/mercadopago/status${query({ businessId })}`),
  connectMercadoPago: (businessId) =>
    apiFetch(`/payments/mercadopago/connect${query({ businessId })}`),
  disconnectMercadoPago: (businessId) =>
    apiFetch(`/payments/mercadopago/${businessId}`, { method: "DELETE" }),

  getCash: (businessId) => apiFetch(`/businesses/${businessId}/cash`),
  addCashMovement: (businessId, movement) =>
    apiFetch(`/businesses/${businessId}/cash-movements`, {
      method: "POST",
      body: movement,
    }),
  updateCashMovement: (movementId, patch) =>
    apiFetch(`/cash-movements/${movementId}`, {
      method: "PATCH",
      body: patch,
    }),
  deleteCashMovement: (movementId) =>
    apiFetch(`/cash-movements/${movementId}`, { method: "DELETE" }),
  reconcileCashMovement: (movementId) =>
    apiFetch(`/cash-movements/${movementId}/reconcile`, {
      method: "POST",
      body: {},
    }),
  getCashCategories: (businessId) =>
    apiFetch(`/businesses/${businessId}/cash-categories`),
  addCashCategory: (businessId, category) =>
    apiFetch(`/businesses/${businessId}/cash-categories`, {
      method: "POST",
      body: category,
    }),
  updateCashCategory: (categoryId, patch) =>
    apiFetch(`/cash-categories/${categoryId}`, {
      method: "PATCH",
      body: patch,
    }),
  deleteCashCategory: (categoryId) =>
    apiFetch(`/cash-categories/${categoryId}`, { method: "DELETE" }),

  getFeedback: (businessId) =>
    apiFetch(`/businesses/${businessId}/feedback`),
  updateFeedback: (feedbackId, patch) =>
    apiFetch(`/feedback/${feedbackId}`, { method: "PATCH", body: patch }),
  deleteFeedback: (feedbackId) =>
    apiFetch(`/feedback/${feedbackId}`, { method: "DELETE" }),

  uploadImage: async (businessId, file) => {
    const data = await fileToDataUrl(file);
    return apiFetch("/uploads", {
      method: "POST",
      body: { businessId, data, filename: file.name },
    });
  },
  deleteMedia: (mediaId) =>
    apiFetch(`/uploads/${mediaId}`, { method: "DELETE" }),
  requestImageSlots: (businessId) =>
    apiFetch(`/businesses/${businessId}/image-slots/request`, {
      method: "POST",
      body: {},
    }),

  getSite: (businessId) => apiFetch(`/businesses/${businessId}/site`),
  putSite: (businessId, patch) =>
    apiFetch(`/businesses/${businessId}/site`, { method: "PUT", body: patch }),
  publishSite: (businessId, note) =>
    apiFetch(`/businesses/${businessId}/site/publish`, {
      method: "POST",
      body: { note },
    }),
  restoreSiteVersion: (businessId, versionId) =>
    apiFetch(`/businesses/${businessId}/site/versions/${versionId}/restore`, {
      method: "POST",
      body: {},
    }),

  addPoint: (businessId, point) =>
    apiFetch(`/businesses/${businessId}/points`, {
      method: "POST",
      body: point,
    }),
  updatePoint: (pointId, patch) =>
    apiFetch(`/points/${pointId}`, { method: "PATCH", body: patch }),
  deletePoint: (pointId) =>
    apiFetch(`/points/${pointId}`, { method: "DELETE" }),

  getMenuItems: (businessId) =>
    apiFetch(`/businesses/${businessId}/menu-items`),
  addMenuItem: (businessId, item) =>
    apiFetch(`/businesses/${businessId}/menu-items`, {
      method: "POST",
      body: item,
    }),
  updateMenuItem: (menuItemId, patch) =>
    apiFetch(`/menu-items/${menuItemId}`, { method: "PATCH", body: patch }),
  deleteMenuItem: (menuItemId) =>
    apiFetch(`/menu-items/${menuItemId}`, { method: "DELETE" }),

  getPromos: (businessId) => apiFetch(`/businesses/${businessId}/promos`),
  addPromo: (businessId, promo) =>
    apiFetch(`/businesses/${businessId}/promos`, {
      method: "POST",
      body: promo,
    }),
  updatePromo: (promoId, patch) =>
    apiFetch(`/promos/${promoId}`, { method: "PATCH", body: patch }),
  deletePromo: (promoId) =>
    apiFetch(`/promos/${promoId}`, { method: "DELETE" }),
};
