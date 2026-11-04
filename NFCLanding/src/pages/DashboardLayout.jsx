import { NavLink, Outlet, Link } from "react-router-dom";
import {
  ExternalLink,
  FilePenLine,
  LayoutDashboard,
  LogOut,
  Nfc,
  RefreshCw,
} from "lucide-react";

import { useApp } from "../store/useApp";

function DashboardLayout() {
  const { business, session, logout, resetDemo } = useApp();

  const handleReset = () => {
    const confirmed = window.confirm(
      "¿Restaurar los datos del demo? Se perderán los cambios que hiciste."
    );
    if (confirmed) resetDemo();
  };

  const navItems = [
    { to: "/dashboard", label: "Resumen", icon: LayoutDashboard, end: true },
    { to: "/dashboard/puntos", label: "Puntos NFC", icon: Nfc },
    { to: "/dashboard/contenido", label: "Contenido", icon: FilePenLine },
  ];

  return (
    <div className="dash">
      <aside className="dash__sidebar">
        <div className="dash__brand">
          <Link to="/" className="dash__logo">
            NFC<span>.</span>
          </Link>
          <span className="dash__demo-badge">DEMO</span>
        </div>

        <div className="dash__business">
          <span className="dash__business-icon">
            {business.logoEmoji}
          </span>
          <div>
            <strong>{business.name}</strong>
            <span>Plan PRO</span>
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
                className={({ isActive }) =>
                  `dash__nav-link ${isActive ? "is-active" : ""}`
                }
              >
                <Icon size={18} />
                {item.label}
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

          <button
            type="button"
            className="dash__reset"
            onClick={handleReset}
          >
            <RefreshCw size={14} />
            Restaurar demo
          </button>

          <div className="dash__user">
            <div className="dash__avatar">
              {session?.email?.slice(0, 1).toUpperCase() || "N"}
            </div>
            <div>
              <strong>{session?.name || "Dueño del negocio"}</strong>
              <span>{session?.email}</span>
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
