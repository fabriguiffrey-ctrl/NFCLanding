import { useCallback, useEffect, useMemo, useState } from "react";

import { createSeedData, DEMO_EMAIL } from "../data/seed";
import { AppContext } from "./context";

const DATA_KEY = "nfc-demo-data-v1";
const AUTH_KEY = "nfc-demo-auth-v1";


function uid(prefix = "id") {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

function loadData() {
  try {
    const stored = window.localStorage.getItem(DATA_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed?.business && Array.isArray(parsed.points)) return parsed;
    }
  } catch {
    // Ignore corrupted storage and fall back to the seed.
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

export function AppProvider({ children }) {
  const [data, setData] = useState(loadData);
  const [session, setSession] = useState(loadAuth);

  useEffect(() => {
    window.localStorage.setItem(DATA_KEY, JSON.stringify(data));
  }, [data]);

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
          setData(JSON.parse(event.newValue));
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

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const recordEvent = useCallback((pointId, type, meta = {}) => {
    setData((current) => ({
      ...current,
      events: [
        {
          id: uid("ev"),
          pointId: pointId || null,
          type,
          ts: Date.now(),
          ...meta,
        },
        ...current.events,
      ].slice(0, 6000),
    }));
  }, []);

  const login = useCallback((email) => {
    setSession({
      email: email || DEMO_EMAIL,
      name: "Dueño de Café Central",
      since: Date.now(),
    });
  }, []);

  const logout = useCallback(() => setSession(null), []);

  const updateBusiness = useCallback((patch) => {
    setData((current) => ({
      ...current,
      business: { ...current.business, ...patch },
    }));
  }, []);

  const addPoint = useCallback((point) => {
    setData((current) => ({
      ...current,
      points: [
        ...current.points,
        {
          id: uid("pt"),
          name: point.name || "Nuevo punto",
          type: point.type || "NFC",
          location: point.location || "",
          active: true,
        },
      ],
    }));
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
    setData((current) => ({
      ...current,
      business: {
        ...current.business,
        menu: [
          ...current.business.menu,
          {
            id: uid("mi"),
            name: item.name || "Nuevo producto",
            description: item.description || "",
            price: item.price || "",
          },
        ],
      },
    }));
  }, []);

  const updateMenuItem = useCallback((id, patch) => {
    setData((current) => ({
      ...current,
      business: {
        ...current.business,
        menu: current.business.menu.map((item) =>
          item.id === id ? { ...item, ...patch } : item
        ),
      },
    }));
  }, []);

  const deleteMenuItem = useCallback((id) => {
    setData((current) => ({
      ...current,
      business: {
        ...current.business,
        menu: current.business.menu.filter((item) => item.id !== id),
      },
    }));
  }, []);

  const addPromo = useCallback((promo) => {
    setData((current) => ({
      ...current,
      business: {
        ...current.business,
        promos: [
          ...current.business.promos,
          {
            id: uid("pr"),
            title: promo.title || "Nueva promoción",
            detail: promo.detail || "",
          },
        ],
      },
    }));
  }, []);

  const updatePromo = useCallback((id, patch) => {
    setData((current) => ({
      ...current,
      business: {
        ...current.business,
        promos: current.business.promos.map((promo) =>
          promo.id === id ? { ...promo, ...patch } : promo
        ),
      },
    }));
  }, []);

  const deletePromo = useCallback((id) => {
    setData((current) => ({
      ...current,
      business: {
        ...current.business,
        promos: current.business.promos.filter((promo) => promo.id !== id),
      },
    }));
  }, []);

  const resetDemo = useCallback(() => {
    setData((current) => ({
      ...createSeedData(),
      revision: (current.revision || 0) + 1,
    }));
  }, []);

  const value = useMemo(
    () => ({
      ...data,
      session,
      login,
      logout,
      recordEvent,
      updateBusiness,
      addPoint,
      updatePoint,
      deletePoint,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      addPromo,
      updatePromo,
      deletePromo,
      resetDemo,
    }),
    [
      data,
      session,
      login,
      logout,
      recordEvent,
      updateBusiness,
      addPoint,
      updatePoint,
      deletePoint,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      addPromo,
      updatePromo,
      deletePromo,
      resetDemo,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
