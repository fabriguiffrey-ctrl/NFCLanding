import { useEffect } from "react";
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

import { AppProvider } from "./store/AppStore";
import { AuthProvider } from "./store/AuthStore";
import { DashboardDataProvider } from "./store/DashboardDataStore";
import { getTag } from "./lib/publicApi";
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
import Finance from "./pages/dashboard/Finance";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function TagRedirect() {
  const { code } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    getTag(code)
      .then((data) => {
        if (!cancelled) {
          navigate(`/b/${data.slug}?p=${data.pointId}`, { replace: true });
        }
      })
      .catch(() => {
        if (!cancelled) navigate("/", { replace: true });
      });

    return () => {
      cancelled = true;
    };
  }, [code, navigate]);

  return (
    <div className="biz-empty">
      <h1>Leyendo tag...</h1>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AuthProvider>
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
                  <DashboardDataProvider>
                    <DashboardLayout />
                  </DashboardDataProvider>
                </RequireAuth>
              }
            >
              <Route index element={<Overview />} />
              <Route path="pedidos" element={<Orders />} />
              <Route path="experiencias" element={<Experiences />} />
              <Route path="puntos" element={<Points />} />
              <Route path="ingresos" element={<Finance />} />
              <Route path="sitio" element={<Site />} />
              <Route path="contenido" element={<Content />} />
            </Route>

            <Route path="*" element={<Landing />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </AppProvider>
  );
}

export default App;
