import { useEffect } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useParams,
} from "react-router-dom";

import { AppProvider } from "./store/AppStore";
import { useApp } from "./store/useApp";
import RequireAuth from "./components/RequireAuth";
import Landing from "./pages/Landing";
import BusinessPage from "./pages/BusinessPage";
import Login from "./pages/Login";
import DashboardLayout from "./pages/DashboardLayout";
import Overview from "./pages/dashboard/Overview";
import Points from "./pages/dashboard/Points";
import Content from "./pages/dashboard/Content";
import Site from "./pages/dashboard/Site";
import Orders from "./pages/dashboard/Orders";
import Experiences from "./pages/dashboard/Experiences";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function TagRedirect() {
  const { code } = useParams();
  const { allPoints } = useApp();
  const point = allPoints.find((item) => item.code === code);

  if (!point) return <Navigate to="/" replace />;

  return (
    <Navigate to={`/b/${point.businessId}?p=${point.id}`} replace />
  );
}

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/b/:slug" element={<BusinessPage />} />
          <Route path="/t/:code" element={<TagRedirect />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <DashboardLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Overview />} />
            <Route path="pedidos" element={<Orders />} />
            <Route path="experiencias" element={<Experiences />} />
            <Route path="puntos" element={<Points />} />
            <Route path="sitio" element={<Site />} />
            <Route path="contenido" element={<Content />} />
          </Route>

          <Route path="*" element={<Landing />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
