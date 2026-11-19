import { useCallback, useEffect, useMemo, useState } from "react";

import { api, getToken, setToken } from "../lib/api";
import { AuthContext } from "./context";

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(getToken);
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  const applySession = useCallback((payload) => {
    setUser(payload?.user || null);
    setBusiness(payload?.business || null);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setTokenState(null);
    setUser(null);
    setBusiness(null);
  }, []);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setLoading(false);
      return null;
    }

    setLoading(true);
    try {
      const payload = await api.me();
      applySession(payload);
      return payload;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [applySession, logout]);

  const login = useCallback(
    async (email, password) => {
      const payload = await api.login(email, password);
      setToken(payload.token);
      setTokenState(payload.token);
      applySession(payload);
      return payload;
    },
    [applySession]
  );

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const handler = () => logout();
    window.addEventListener("detoque:unauthorized", handler);
    return () => window.removeEventListener("detoque:unauthorized", handler);
  }, [logout]);

  const value = useMemo(
    () => ({ token, user, business, loading, login, logout, refresh }),
    [token, user, business, loading, login, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
