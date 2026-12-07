import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { api } from "../lib/api";
import {
  applyTemplateToSite,
  normalizeSite,
  templateTheme,
} from "../data/templates";
import { useAuth } from "./useAuth";
import { DashboardDataContext } from "./context";

const BUSINESS_FIELDS = [
  "name",
  "slug",
  "category",
  "tagline",
  "description",
  "logoEmoji",
  "brandColor",
  "brandDark",
  "brandAccent",
  "commerceEnabled",
  "paymentMode",
  "feedbackEnabled",
  "fulfillmentModes",
  "feedbackTitle",
  "phone",
  "whatsapp",
  "instagram",
  "address",
  "hours",
  "reviewUrl",
  "mapUrl",
  "plan",
  "status",
];

const POINT_FIELDS = ["name", "type", "location", "active", "overrides"];

function toMs(value) {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
}

function slugify(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

function parseOverrides(value) {
  if (!value) return { actions: {} };
  try {
    return typeof value === "string" ? JSON.parse(value) : value;
  } catch {
    return { actions: {} };
  }
}

function normalizePoint(point) {
  return {
    id: point.id,
    businessId: point.businessId,
    code: point.publicId,
    publicId: point.publicId,
    name: point.name,
    type: point.type,
    location: point.location,
    active: point.active,
    overrides: parseOverrides(point.overrides),
  };
}

function normalizeOrder(order) {
  return {
    ...order,
    items: Array.isArray(order.items) ? order.items : [],
    statusHistory: Array.isArray(order.statusHistory) ? order.statusHistory : [],
    createdAt: toMs(order.createdAt),
    updatedAt: toMs(order.updatedAt || order.createdAt),
  };
}

function normalizeFeedback(item) {
  return { ...item, createdAt: toMs(item.createdAt) };
}

function pickFields(source, fields) {
  const clean = {};
  fields.forEach((key) => {
    if (source[key] !== undefined) clean[key] = source[key];
  });
  return clean;
}

export function DashboardDataProvider({ children }) {
  const { business: sessionBusiness } = useAuth();
  const businessId = sessionBusiness?.id || null;

  const [raw, setRaw] = useState({
    business: null,
    points: [],
    orders: [],
    feedback: [],
    site: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const persistTimer = useRef(null);

  const load = useCallback(async () => {
    if (!businessId) return;
    setLoading(true);
    setError("");
    try {
      const [businessRes, ordersRes, feedbackRes, siteRes] = await Promise.all([
        api.getBusiness(businessId),
        api.getOrders(businessId),
        api.getFeedback(businessId),
        api.getSite(businessId),
      ]);
      const business = businessRes.business;
      setRaw({
        business,
        points: (business.points || []).map(normalizePoint),
        orders: (ordersRes.orders || []).map(normalizeOrder),
        feedback: (feedbackRes.feedback || []).map(normalizeFeedback),
        site: siteRes.site,
      });
      setRevision((value) => value + 1);
    } catch (err) {
      setError(err?.message || "No se pudo cargar el panel.");
    } finally {
      setLoading(false);
    }
  }, [businessId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(
    () => () => {
      if (persistTimer.current) clearTimeout(persistTimer.current);
    },
    []
  );

  const business = useMemo(() => {
    if (!raw.business) return null;
    const siteConfig = normalizeSite(raw.site?.config || {}, raw.business);
    const siteDraft = normalizeSite(
      raw.site?.draft || raw.site?.config || {},
      raw.business
    );
    return {
      ...raw.business,
      menu: (raw.business.menuItems || []).map((item) => ({
        id: item.id,
        name: item.name,
        description: item.description,
        price: item.price,
        active: item.active,
      })),
      promos: (raw.business.promos || []).map((item) => ({
        id: item.id,
        title: item.title,
        detail: item.detail,
        active: item.active,
      })),
      theme: templateTheme(siteConfig.template),
      site: siteConfig,
      siteDraft,
      siteVersions: (raw.site?.versions || []).map((version) => ({
        id: version.id,
        note: version.note,
        ts: toMs(version.createdAt),
        site: normalizeSite(version.config, raw.business),
      })),
      publishStatus: raw.site?.publishStatus || "draft",
      revision,
    };
  }, [raw.business, raw.site, revision]);

  const refreshSite = useCallback(async () => {
    if (!businessId) return;
    const { site } = await api.getSite(businessId);
    setRaw((current) => ({ ...current, site }));
  }, [businessId]);

  const scheduleSitePersist = useCallback(
    (draft) => {
      if (!businessId) return;
      if (persistTimer.current) clearTimeout(persistTimer.current);
      persistTimer.current = setTimeout(() => {
        api.putSite(businessId, { draft }).catch(() => {});
      }, 600);
    },
    [businessId]
  );

  const updateSiteDraft = useCallback(
    (updater) => {
      if (!raw.site) return;
      const base = normalizeSite(
        raw.site.draft || raw.site.config || {},
        raw.business
      );
      const next =
        typeof updater === "function"
          ? updater(JSON.parse(JSON.stringify(base)))
          : { ...base, ...updater };
      const normalized = normalizeSite(next, raw.business);
      scheduleSitePersist(normalized);
      setRaw((current) => ({
        ...current,
        site: { ...current.site, draft: normalized, publishStatus: "draft" },
      }));
    },
    [raw.site, raw.business, scheduleSitePersist]
  );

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

  const updateSiteBrand = useCallback(
    (patch) => {
      updateSiteDraft((site) => ({ ...site, ...patch }));
    },
    [updateSiteDraft]
  );

  const setSiteTemplate = useCallback(
    (templateId) => {
      updateSiteDraft((site) => applyTemplateToSite(site, templateId));
    },
    [updateSiteDraft]
  );

  const submitSiteForReview = useCallback(async () => {
    if (!businessId) return;
    await api.putSite(businessId, { publishStatus: "pending" });
    setRaw((current) =>
      current.site
        ? { ...current, site: { ...current.site, publishStatus: "pending" } }
        : current
    );
  }, [businessId]);

  const publishSite = useCallback(
    async (note = "") => {
      if (!businessId) return;
      await api.publishSite(businessId, note);
      await refreshSite();
    },
    [businessId, refreshSite]
  );

  const revertSiteVersion = useCallback(
    async (versionId) => {
      if (!businessId) return;
      await api.restoreSiteVersion(businessId, versionId);
      await refreshSite();
    },
    [businessId, refreshSite]
  );

  const resetSiteDraft = useCallback(() => {
    if (!raw.site) return;
    const config = normalizeSite(raw.site.config || {}, raw.business);
    scheduleSitePersist(config);
    setRaw((current) => ({
      ...current,
      site: { ...current.site, draft: config, publishStatus: "draft" },
    }));
  }, [raw.site, raw.business, scheduleSitePersist]);

  const updateBusiness = useCallback(
    async (patch) => {
      if (!businessId) return;
      const body = pickFields(patch, BUSINESS_FIELDS);
      if (Array.isArray(body.fulfillmentModes)) {
        body.fulfillmentModes = JSON.stringify(body.fulfillmentModes);
      }
      await api.updateBusiness(businessId, body);
      await load();
    },
    [businessId, load]
  );

  const addPoint = useCallback(
    async (point) => {
      if (!businessId) return;
      const base = slugify(point.name) || "punto";
      const publicId = `${base}-${Math.random().toString(36).slice(2, 6)}`;
      const { point: created } = await api.addPoint(businessId, {
        publicId,
        name: point.name || "Nuevo punto",
        type: point.type || "TOQUE",
        location: point.location || "",
        active: true,
      });
      setRaw((current) => ({
        ...current,
        points: [...current.points, normalizePoint(created)],
      }));
    },
    [businessId]
  );

  const updatePoint = useCallback(async (pointId, patch) => {
    const { point } = await api.updatePoint(
      pointId,
      pickFields(patch, POINT_FIELDS)
    );
    setRaw((current) => ({
      ...current,
      points: current.points.map((item) =>
        item.id === pointId ? normalizePoint(point) : item
      ),
    }));
  }, []);

  const deletePoint = useCallback(async (pointId) => {
    await api.deletePoint(pointId);
    setRaw((current) => ({
      ...current,
      points: current.points.filter((item) => item.id !== pointId),
    }));
  }, []);

  const updatePointOverride = useCallback(
    async (pointId, actionType, patch) => {
      const current = raw.points.find((item) => item.id === pointId);
      const overrides = parseOverrides(current?.overrides);
      const actions = { ...(overrides.actions || {}) };
      actions[actionType] = { ...(actions[actionType] || {}), ...patch };

      const { point } = await api.updatePoint(pointId, {
        overrides: { ...overrides, actions },
      });
      setRaw((state) => ({
        ...state,
        points: state.points.map((item) =>
          item.id === pointId ? normalizePoint(point) : item
        ),
      }));
    },
    [raw.points]
  );

  const addMenuItem = useCallback(
    async (item) => {
      await api.addMenuItem(businessId, {
        name: item.name || "Nuevo producto",
        description: item.description || "",
        price: item.price || "",
        active: item.active !== false,
      });
      await load();
    },
    [businessId, load]
  );

  const updateMenuItem = useCallback(
    async (menuItemId, patch) => {
      await api.updateMenuItem(menuItemId, patch);
      await load();
    },
    [load]
  );

  const deleteMenuItem = useCallback(
    async (menuItemId) => {
      await api.deleteMenuItem(menuItemId);
      await load();
    },
    [load]
  );

  const addPromo = useCallback(
    async (promo) => {
      await api.addPromo(businessId, {
        title: promo.title || "Nueva promoción",
        detail: promo.detail || "",
        active: promo.active !== false,
      });
      await load();
    },
    [businessId, load]
  );

  const updatePromo = useCallback(
    async (promoId, patch) => {
      await api.updatePromo(promoId, patch);
      await load();
    },
    [load]
  );

  const deletePromo = useCallback(
    async (promoId) => {
      await api.deletePromo(promoId);
      await load();
    },
    [load]
  );

  const updateOrderStatus = useCallback(async (orderId, status, message) => {
    const { order } = await api.updateOrderStatus(orderId, status, message);
    setRaw((current) => ({
      ...current,
      orders: current.orders.map((item) =>
        item.id === orderId ? normalizeOrder(order) : item
      ),
    }));
  }, []);

  const toggleFeedbackPublished = useCallback(
    async (feedbackId) => {
      const current = raw.feedback.find((item) => item.id === feedbackId);
      const { feedback } = await api.updateFeedback(feedbackId, {
        published: !current?.published,
      });
      setRaw((state) => ({
        ...state,
        feedback: state.feedback.map((item) =>
          item.id === feedbackId ? normalizeFeedback(feedback) : item
        ),
      }));
    },
    [raw.feedback]
  );

  const deleteFeedback = useCallback(async (feedbackId) => {
    await api.deleteFeedback(feedbackId);
    setRaw((current) => ({
      ...current,
      feedback: current.feedback.filter((item) => item.id !== feedbackId),
    }));
  }, []);

  const value = useMemo(
    () => ({
      business,
      points: raw.points,
      orders: raw.orders,
      feedback: raw.feedback,
      events: [],
      revision,
      loading,
      error,
      reload: load,
      updateBusiness,
      updateSiteSection,
      updateSiteAction,
      updateSiteBrand,
      setSiteTemplate,
      submitSiteForReview,
      publishSite,
      revertSiteVersion,
      resetSiteDraft,
      addPoint,
      updatePoint,
      deletePoint,
      updatePointOverride,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      addPromo,
      updatePromo,
      deletePromo,
      updateOrderStatus,
      toggleFeedbackPublished,
      deleteFeedback,
    }),
    [
      business,
      raw.points,
      raw.orders,
      raw.feedback,
      revision,
      loading,
      error,
      load,
      updateBusiness,
      updateSiteSection,
      updateSiteAction,
      updateSiteBrand,
      setSiteTemplate,
      submitSiteForReview,
      publishSite,
      revertSiteVersion,
      resetSiteDraft,
      addPoint,
      updatePoint,
      deletePoint,
      updatePointOverride,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      addPromo,
      updatePromo,
      deletePromo,
      updateOrderStatus,
      toggleFeedbackPublished,
      deleteFeedback,
    ]
  );

  return (
    <DashboardDataContext.Provider value={value}>
      {children}
    </DashboardDataContext.Provider>
  );
}
