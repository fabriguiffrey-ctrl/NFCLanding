import { Navigate, useLocation } from "react-router-dom";

import { useApp } from "../store/useApp";

function RequireAuth({ children }) {
  const { session } = useApp();
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

export default RequireAuth;
