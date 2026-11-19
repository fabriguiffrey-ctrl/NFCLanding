import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../store/useAuth";

function RequireAuth({ children }) {
  const { token, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="dash-page">
        <p className="dash-empty">Cargando…</p>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

export default RequireAuth;
