import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  CELSIUS_SLUG,
  createSeedData,
  DEMO_BRAND,
  DEMO_EMAIL,
  DEMO_SLUG,
} from "../data/seed";
import {
  applyTemplateToSite,
  normalizeSite,
} from "../data/templates";
import {
  clearAllCarts,
  formatCurrency,
  parsePriceToCents,
  statusMessageTemplate,
} from "../lib/orders";
import { clampRating } from "../lib/feedback";
import { AppContext } from "./context";

const DATA_KEY = "detoque-demo-data-v4";
const LEGACY_DATA_KEY = "detoque-demo-data-v3";
const AUTH_KEY = "detoque-demo-auth-v2";

function uid(prefix = "id") {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function normalizeBusiness(business) {
  if (!business) return business;
  const normalized = {
    ...business,
    brandColor:
      business.brandColor === "#7a3dcf" ? DEMO_BRAND : business.brandColor,
    menuTitle: business.menuTitle || "Menú",
    menuAction: business.menuAction || "Ver menú",
    menuHint: business.menuHint || "Productos y precios",
    promoTitle: business.promoTitle || "Promos de hoy",
    theme: business.theme || "cafe",
    brandDark: business.brandDark || "#2a1710",
    plan: business.plan || "PRO",
    publishStatus: business.publishStatus || "published",
    commerceEnabled: business.commerceEnabled ?? true,
    fulfillmentModes:
      Array.isArray(business.fulfillmentModes) &&
      business.fulfillmentModes.length > 0
        ? business.fulfillmentModes
        : ["pickup", "delivery"],
    feedbackEnabled: business.feedbackEnabled ?? true,
    feedbackTitle:
      business.feedbackTitle ||
      `Contanos tu experiencia en ${business.name || "el negocio"}`,
  };

  const site = normalizeSite(normalized.site, normalized);
  return {
    ...normalized,
    site,
    siteDraft: normalizeSite(normalized.siteDraft || site, normalized),
    siteVersions: Array.isArray(normalized.siteVersions)
      ? normalized.siteVersions
      : [],
  };
}

function normalizeOrder(order, fallbackBusinessId) {
  return {
    id: order.id,
    businessId: order.businessId || fallbackBusinessId,
    pointId: order.pointId || null,
    number: Number(order.number) || 1,
    items: Array.isArray(order.items)
      ? order.items.map((item) => ({
          menuItemId: item.menuItemId || "",
          name: item.name || "Producto",
          price: item.price || "",
          priceCents: Number(item.priceCents) || 0,
          qty: Math.max(1, Number(item.qty) || 1),
          totalCents:
            Number(item.totalCents) ||
            (Number(item.priceCents) || 0) * Math.max(1, Number(item.qty) || 1),
        }))
      : [],
    totalCents: Number(order.totalCents) || 0,
    total: order.total || formatCurrency(Number(order.totalCents) || 0),
    fulfillment: order.fulfillment === "delivery" ? "delivery" : "pickup",
    status: order.status || "pending",
    statusMessage: order.statusMessage || statusMessageTemplate(order.status),
    customerName: order.customerName || "",
    customerPhone: order.customerPhone || "",
    address: order.address || "",
    note: order.note || "",
    createdAt: Number(order.createdAt) || Date.now(),
    updatedAt: Number(order.updatedAt) || Number(order.createdAt) || Date.now(),
    statusHistory: Array.isArray(order.statusHistory)
      ? order.statusHistory
      : [],
  };
}

function normalizeFeedback(item, fallbackBusinessId) {
  return {
    id: item.id,
    businessId: item.businessId || fallbackBusinessId,
    name: item.name || "",
    rating: clampRating(item.rating),
    message: item.message || "",
    published: Boolean(item.published),
    createdAt: Number(item.createdAt) || Date.now(),
  };
}

function normalizeData(data) {
  if (
    !Array.isArray(data?.businesses) ||
    data.businesses.length === 0 ||
    !Array.isArray(data.points)
  ) {
    return null;
  }
  const fallbackBusinessId = data.businesses[0].slug;
  return {
    ...data,
    businesses: data.businesses.map(normalizeBusiness),
    points: data.points.map((point) => ({
      ...point,
      businessId: point.businessId || fallbackBusinessId,
      code:
        point.code || `${point.businessId || fallbackBusinessId}-${point.id}`,
      overrides: point.overrides || { actions: {} },
    })),
    events: (data.events || []).map((event) => ({
      ...event,
      businessId: event.businessId || fallbackBusinessId,
    })),
    orders: (data.orders || []).map((order) =>
      normalizeOrder(order, fallbackBusinessId)
    ),
    feedback: (data.feedback || []).map((item) =>
      normalizeFeedback(item, fallbackBusinessId)
    ),
  };
}

function migrateLegacy(parsed) {
  const seed = createSeedData();
  const legacyBusiness = normalizeBusiness({
    ...seed.businesses[0],
    ...parsed.business,
  });
  const celsius = seed.businesses.find(
    (business) => business.slug === CELSIUS_SLUG
  );

  return {
    revision: parsed.revision || 0,
    activeSlug: legacyBusiness.slug,
    businesses: [legacyBusiness, celsius],
    points: [
      ...(parsed.points || []).map((point) => ({
        ...point,
        businessId: legacyBusiness.slug,
      })),
      ...seed.points.filter((point) => point.businessId === CELSIUS_SLUG),
    ],
    events: [
      ...(parsed.events || []).map((event) => ({
        ...event,
        businessId: legacyBusiness.slug,
      })),
      ...seed.events.filter((event) => event.businessId === CELSIUS_SLUG),
    ].sort((a, b) => b.ts - a.ts),
    orders: seed.orders,
    feedback: seed.feedback,
  };
}

function loadData() {
  try {
    const stored = window.localStorage.getItem(DATA_KEY);
    if (stored) {
      const normalized = normalizeData(JSON.parse(stored));
      if (normalized) return normalized;
    }
  } catch {
    // Ignore corrupted storage and try the legacy demo data.
  }

  try {
    const legacy = window.localStorage.getItem(LEGACY_DATA_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy);
      const normalized = normalizeData(parsed);
      if (normalized) return normalized;
      if (parsed?.business && Array.isArray(parsed.points)) {
        return migrateLegacy(parsed);
      }
    }
  } catch {
    // Ignore corrupted legacy storage and fall back to the seed.
  }

  return createSeedData();
}

function loadAuth() {
  try {
    return JSON.parse(window.localStorage.getItem(AUTH_KEY) || "null");
  } catch {
    return null;
  }
}

function getActiveSlug(data) {
  return data.businesses.some(
    (business) => business.slug === data.activeSlug
  )
    ? data.activeSlug
    : data.businesses[0]?.slug || DEMO_SLUG;
}

function mapActiveBusiness(data, updater) {
  const activeSlug = getActiveSlug(data);
  return {
    ...data,
    businesses: data.businesses.map((business) =>
      business.slug === activeSlug ? updater(business) : business
    ),
  };
}

export function AppProvider({ children }) {
  const [data, setData] = useState(loadData);
  const [session, setSession] = useState(loadAuth);
  const channelRef = useRef(null);
  const lastRemotePayload = useRef(null);

  useEffect(() => {
    const payload = JSON.stringify(data);
    window.localStorage.setItem(DATA_KEY, payload);
    window.localStorage.removeItem(LEGACY_DATA_KEY);

    if (channelRef.current && payload !== lastRemotePayload.current) {
      channelRef.current.postMessage({ type: "data", payload });
    }
  }, [data]);

  useEffect(() => {
    if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
      return undefined;
    }

    const channel = new BroadcastChannel("detoque-sync");
    channelRef.current = channel;

    channel.onmessage = (event) => {
      if (event.data?.type !== "data" || typeof event.data.payload !== "string") {
        return;
      }
      if (event.data.payload === lastRemotePayload.current) return;

      try {
        const normalized = normalizeData(JSON.parse(event.data.payload));
        if (normalized) {
          lastRemotePayload.current = event.data.payload;
          setData(normalized);
        }
      } catch {
        // Ignore malformed cross-tab messages.
      }
    };

    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (session) {
      window.localStorage.setItem(AUTH_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(AUTH_KEY);
    }
  }, [session]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === DATA_KEY && event.newValue) {
        try {
          const normalized = normalizeData(JSON.parse(event.newValue));
          if (normalized) {
            lastRemotePayload.current = event.newValue;
            setData(normalized);
          }
        } catch {
          // Ignore malformed values from other tabs.
        }
      }

      if (event.key === AUTH_KEY) {
        try {
          setSession(event.newValue ? JSON.parse(event.newValue) : null);
        } catch {
          setSession(null);
        }
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState !== "visible") return;
      try {
        const stored = window.localStorage.getItem(DATA_KEY);
        if (!stored || stored === lastRemotePayload.current) return;
        const normalized = normalizeData(JSON.parse(stored));
        if (normalized) {
          lastRemotePayload.current = stored;
          setData(normalized);
        }
      } catch {
        // Ignore unreadable storage on focus.
      }
    };

    window.addEventListener("storage", handleStorage);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("storage", handleStorage);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const activeSlug = getActiveSlug(data);
  const business =
    data.businesses.find((item) => item.slug === activeSlug) ||
    data.businesses[0];

  const points = useMemo(
    () => data.points.filter((point) => point.businessId === activeSlug),
    [data.points, activeSlug]
  );

  const events = useMemo(
    () => data.events.filter((event) => event.businessId === activeSlug),
    [data.events, activeSlug]
  );

  const setActiveBusiness = useCallback((slug) => {
    setData((current) => {
      if (!current.businesses.some((item) => item.slug === slug)) {
        return current;
      }
      return {
        ...current,
        activeSlug: slug,
        revision: (current.revision || 0) + 1,
      };
    });
  }, []);

  const getBusinessData = useCallback(
    (slug) => {
      const found = data.businesses.find((item) => item.slug === slug);
      return {
        business: found,
        points: found
          ? data.points.filter((point) => point.businessId === slug)
          : [],
      };
    },
    [data.businesses, data.points]
  );

  const recordEvent = useCallback((businessId, pointId, type, meta = {}) => {
    setData((current) => ({
      ...current,
      events: [
        {
          id: uid("ev"),
          businessId,
          pointId: pointId || null,
          type,
          ts: Date.now(),
          ...meta,
        },
        ...current.events,
      ].slice(0, 12000),
    }));
  }, []);

  const login = useCallback((email) => {
    setSession({
      email: email || DEMO_EMAIL,
      name: "Dueño del negocio",
      since: Date.now(),
    });
  }, []);

  const logout = useCallback(() => setSession(null), []);

  const updateBusiness = useCallback((patch) => {
    setData((current) =>
      mapActiveBusiness(current, (active) => ({
        ...active,
        ...patch,
        slug: active.slug,
      }))
    );
  }, []);

  const updateSiteDraft = useCallback((updater) => {
    setData((current) =>
      mapActiveBusiness(current, (active) => {
        const base = normalizeSite(active.siteDraft || active.site, active);
        const next =
          typeof updater === "function"
            ? updater(JSON.parse(JSON.stringify(base)))
            : { ...base, ...updater };
        return {
          ...active,
          siteDraft: normalizeSite(next, active),
          publishStatus: "draft",
        };
      })
    );
  }, []);

  const updateSiteSection = useCallback(
    (sectionKey, patch) => {
      updateSiteDraft((site) => ({
        ...site,
        sections: {
          ...site.sections,
          [sectionKey]: { ...site.sections[sectionKey], ...patch },
        },
      }));
    },
    [updateSiteDraft]
  );

  const updateSiteAction = useCallback(
    (actionType, patch) => {
      updateSiteDraft((site) => ({
        ...site,
        actions: site.actions.map((action) =>
          action.type === actionType ? { ...action, ...patch } : action
        ),
      }));
    },
    [updateSiteDraft]
  );

  const setSiteTemplate = useCallback(
    (templateId) => {
      updateSiteDraft((site) => applyTemplateToSite(site, templateId));
    },
    [updateSiteDraft]
  );

  const submitSiteForReview = useCallback(() => {
    setData((current) =>
      mapActiveBusiness(current, (active) => ({
        ...active,
        publishStatus: "pending",
      }))
    );
  }, []);

  const publishSite = useCallback((note = "") => {
    setData((current) =>
      mapActiveBusiness(current, (active) => {
        const published = normalizeSite(active.siteDraft || active.site, active);
        const version = {
          id: uid("ver"),
          ts: Date.now(),
          note: note.trim() || "Publicación",
          site: JSON.parse(JSON.stringify(published)),
        };
        return {
          ...active,
          site: published,
          siteDraft: JSON.parse(JSON.stringify(published)),
          siteVersions: [version, ...(active.siteVersions || [])].slice(0, 20),
          publishStatus: "published",
        };
      })
    );
  }, []);

  const revertSiteVersion = useCallback((versionId) => {
    setData((current) =>
      mapActiveBusiness(current, (active) => {
        const version = (active.siteVersions || []).find(
          (item) => item.id === versionId
        );
        if (!version) return active;
        return {
          ...active,
          siteDraft: normalizeSite(
            JSON.parse(JSON.stringify(version.site)),
            active
          ),
          publishStatus: "draft",
        };
      })
    );
  }, []);

  const resetSiteDraft = useCallback(() => {
    setData((current) =>
      mapActiveBusiness(current, (active) => ({
        ...active,
        siteDraft: normalizeSite(
          JSON.parse(JSON.stringify(active.site)),
          active
        ),
        publishStatus: "draft",
      }))
    );
  }, []);

  const updatePointOverride = useCallback((pointId, actionType, patch) => {
    setData((current) => ({
      ...current,
      points: current.points.map((point) => {
        if (point.id !== pointId) return point;
        const overrides = point.overrides || { actions: {} };
        return {
          ...point,
          overrides: {
            ...overrides,
            actions: {
              ...(overrides.actions || {}),
              [actionType]: {
                ...((overrides.actions || {})[actionType] || {}),
                ...patch,
              },
            },
          },
        };
      }),
    }));
  }, []);

  const updateSiteBrand = useCallback(
    (patch) => {
      updateSiteDraft((site) => ({ ...site, ...patch }));
    },
    [updateSiteDraft]
  );

  const addPoint = useCallback((point) => {
    setData((current) => {
      const activeSlug = getActiveSlug(current);
      const id = uid("pt");
      return {
        ...current,
        points: [
          ...current.points,
          {
            id,
            code: `${activeSlug}-${id}`,
            businessId: activeSlug,
            name: point.name || "Nuevo punto",
            type: point.type || "TOQUE",
            location: point.location || "",
            active: true,
            overrides: { actions: {} },
          },
        ],
      };
    });
  }, []);

  const updatePoint = useCallback((id, patch) => {
    setData((current) => ({
      ...current,
      points: current.points.map((point) =>
        point.id === id ? { ...point, ...patch } : point
      ),
    }));
  }, []);

  const deletePoint = useCallback((id) => {
    setData((current) => ({
      ...current,
      points: current.points.filter((point) => point.id !== id),
    }));
  }, []);

  const addMenuItem = useCallback((item) => {
    setData((current) =>
      mapActiveBusiness(current, (active) => ({
        ...active,
        menu: [
          ...active.menu,
          {
            id: uid("mi"),
            name: item.name || "Nuevo producto",
            description: item.description || "",
            price: item.price || "",
          },
        ],
      }))
    );
  }, []);

  const updateMenuItem = useCallback((id, patch) => {
    setData((current) =>
      mapActiveBusiness(current, (active) => ({
        ...active,
        menu: active.menu.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      }))
    );
  }, []);

  const deleteMenuItem = useCallback((id) => {
    setData((current) =>
      mapActiveBusiness(current, (active) => ({
        ...active,
        menu: active.menu.filter((item) => item.id !== id),
      }))
    );
  }, []);

  const addPromo = useCallback((promo) => {
    setData((current) =>
      mapActiveBusiness(current, (active) => ({
        ...active,
        promos: [
          ...active.promos,
          {
            id: uid("pr"),
            title: promo.title || "Nueva promoción",
            detail: promo.detail || "",
          },
        ],
      }))
    );
  }, []);

  const updatePromo = useCallback((id, patch) => {
    setData((current) =>
      mapActiveBusiness(current, (active) => ({
        ...active,
        promos: active.promos.map((promo) =>
          promo.id === id ? { ...promo, ...patch } : promo
        ),
      }))
    );
  }, []);

  const deletePromo = useCallback((id) => {
    setData((current) =>
      mapActiveBusiness(current, (active) => ({
        ...active,
        promos: active.promos.filter((promo) => promo.id !== id),
      }))
    );
  }, []);

  const placeOrder = useCallback(
    (payload) => {
      const targetBusiness = data.businesses.find(
        (item) => item.slug === payload.businessId
      );
      if (!targetBusiness) return null;

      const menuById = new Map(
        (targetBusiness.menu || []).map((item) => [item.id, item])
      );

      const lines = (payload.items || [])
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

      if (lines.length === 0) return null;

      const totalCents = lines.reduce(
        (sum, line) => sum + line.totalCents,
        0
      );
      const now = Date.now();
      const number =
        data.orders
          .filter((order) => order.businessId === targetBusiness.slug)
          .reduce((max, order) => Math.max(max, Number(order.number) || 0), 0) +
        1;
      const initialMessage = statusMessageTemplate("pending");
      const order = {
        id: uid("ord"),
        businessId: targetBusiness.slug,
        pointId: payload.pointId || null,
        number,
        items: lines,
        totalCents,
        total: formatCurrency(totalCents),
        fulfillment:
          payload.fulfillment === "delivery" ? "delivery" : "pickup",
        status: "pending",
        statusMessage: initialMessage,
        customerName: payload.customerName || "",
        customerPhone: payload.customerPhone || "",
        address: payload.address || "",
        note: payload.note || "",
        createdAt: now,
        updatedAt: now,
        statusHistory: [
          { status: "pending", message: initialMessage, ts: now },
        ],
      };

      setData((current) => ({
        ...current,
        orders: [...current.orders, order].slice(-2000),
        events: [
          {
            id: uid("ev"),
            businessId: order.businessId,
            pointId: order.pointId,
            type: "order",
            ts: now,
          },
          ...current.events,
        ].slice(0, 12000),
      }));

      return order;
    },
    [data.businesses, data.orders]
  );

  const updateOrderStatus = useCallback((orderId, status, message) => {
    setData((current) => ({
      ...current,
      orders: current.orders.map((order) => {
        if (order.id !== orderId) return order;
        if (order.status === "delivered" || order.status === "cancelled") {
          return order;
        }
        const now = Date.now();
        const statusMessage =
          (message && message.trim()) || statusMessageTemplate(status);
        return {
          ...order,
          status,
          statusMessage,
          updatedAt: now,
          statusHistory: [
            ...(order.statusHistory || []),
            { status, message: statusMessage, ts: now },
          ],
        };
      }),
    }));
  }, []);

  const addFeedback = useCallback((payload) => {
    const now = Date.now();
    const item = {
      id: uid("fb"),
      businessId: payload.businessId,
      name: (payload.name || "").trim(),
      rating: clampRating(payload.rating),
      message: (payload.message || "").trim(),
      published: false,
      createdAt: now,
    };
    setData((current) => ({
      ...current,
      feedback: [...current.feedback, item].slice(-2000),
    }));
    return item;
  }, []);

  const toggleFeedbackPublished = useCallback((feedbackId) => {
    setData((current) => ({
      ...current,
      feedback: current.feedback.map((item) =>
        item.id === feedbackId ? { ...item, published: !item.published } : item
      ),
    }));
  }, []);

  const deleteFeedback = useCallback((feedbackId) => {
    setData((current) => ({
      ...current,
      feedback: current.feedback.filter((item) => item.id !== feedbackId),
    }));
  }, []);

  const resetDemo = useCallback(() => {
    clearAllCarts();
    setData((current) => ({
      ...createSeedData(),
      activeSlug: getActiveSlug(current),
      revision: (current.revision || 0) + 1,
    }));
  }, []);

  const value = useMemo(
    () => ({
      ...data,
      businesses: data.businesses,
      activeSlug,
      business,
      points,
      allPoints: data.points,
      events,
      session,
      setActiveBusiness,
      getBusinessData,
      login,
      logout,
      recordEvent,
      updateBusiness,
      updateSiteDraft,
      updateSiteSection,
      updateSiteAction,
      updateSiteBrand,
      setSiteTemplate,
      submitSiteForReview,
      publishSite,
      revertSiteVersion,
      resetSiteDraft,
      updatePointOverride,
      addPoint,
      updatePoint,
      deletePoint,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      addPromo,
      updatePromo,
      deletePromo,
      placeOrder,
      updateOrderStatus,
      addFeedback,
      toggleFeedbackPublished,
      deleteFeedback,
      resetDemo,
    }),
    [
      data,
      activeSlug,
      business,
      points,
      events,
      session,
      setActiveBusiness,
      getBusinessData,
      login,
      logout,
      recordEvent,
      updateBusiness,
      updateSiteDraft,
      updateSiteSection,
      updateSiteAction,
      updateSiteBrand,
      setSiteTemplate,
      submitSiteForReview,
      publishSite,
      revertSiteVersion,
      resetSiteDraft,
      updatePointOverride,
      addPoint,
      updatePoint,
      deletePoint,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      addPromo,
      updatePromo,
      deletePromo,
      placeOrder,
      updateOrderStatus,
      addFeedback,
      toggleFeedbackPublished,
      deleteFeedback,
      resetDemo,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
