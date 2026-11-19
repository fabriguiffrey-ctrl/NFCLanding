import { NavLink, Outlet, Link } from "react-router-dom";
import {
  ExternalLink,
  FilePenLine,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  MessageSquare,
  Nfc,
  ShoppingBag,
} from "lucide-react";

import { useAuth } from "../store/useAuth";
import { useDashboardData } from "../store/useDashboardData";

function DashboardLayout() {
  const { user, logout } = useAuth();
  const { business, orders, feedback, loading } = useDashboardData();

  if (loading || !business) {
    return (
      <div className="dash-page">
        <p className="dash-empty">Cargando panel…</p>
      </div>
    );
  }

  const pendingOrders = orders.filter(
    (order) => order.businessId === business.id && order.status === "pending"
  ).length;
  const pendingFeedback = feedback.filter(
    (item) => item.businessId === business.id && !item.published
  ).length;

  const navItems = [
    { to: "/dashboard", label: "Resumen", icon: LayoutDashboard, end: true },
    {
      to: "/dashboard/pedidos",
      label: "Pedidos",
      icon: ShoppingBag,
      badge: pendingOrders,
    },
    {
      to: "/dashboard/experiencias",
      label: "Experiencias",
      icon: MessageSquare,
      badge: pendingFeedback,
    },
    { to: "/dashboard/sitio", label: "Sitio", icon: LayoutTemplate },
    { to: "/dashboard/contenido", label: "Contenido", icon: FilePenLine },
    { to: "/dashboard/puntos", label: "Puntos NFC", icon: Nfc },
  ];

  return (
    <div className="dash" style={{ "--brand": business.brandColor }}>
      <aside className="dash__sidebar">
        <div className="dash__brand">
          <Link to="/" className="dash__logo">
            detoque<span>.</span>
          </Link>
          <span className="dash__demo-badge">PANEL</span>
        </div>

        <div className="dash__business">
          <span className="dash__business-icon">
            {business.logoEmoji}
          </span>
          <div>
            <strong>{business.name}</strong>
            <span>Plan {business.plan || "PRO"}</span>
          </div>
        </div>

        <nav className="dash__nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={item.label}
                aria-label={item.label}
                className={({ isActive }) =>
                  `dash__nav-link ${isActive ? "is-active" : ""}`
                }
              >
                <Icon size={18} />
                <span className="dash__nav-label">{item.label}</span>
                {item.badge > 0 && (
                  <span className="dash__nav-badge">{item.badge}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="dash__sidebar-footer">
          <a
            className="dash__public-link"
            href={`/b/${business.slug}`}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={16} />
            Ver página pública
          </a>

          <div className="dash__user">
            <div className="dash__avatar">
              {user?.email?.slice(0, 1).toUpperCase() || "N"}
            </div>
            <div>
              <strong>{user?.name || "Dueño del negocio"}</strong>
              <span>{user?.email}</span>
            </div>
          </div>

          <button type="button" className="dash__logout" onClick={logout}>
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="dash__main">
        <Outlet />
      </main>
    </div>
  );
}

export default DashboardLayout;
