import { useEffect, useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import {
  Bell,
  CheckCheck,
  ExternalLink,
  FilePenLine,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  MessageSquare,
  ScanLine,
  ShoppingBag,
  Wallet,
} from "lucide-react";

import { api } from "../lib/api";
import { relativeTime } from "../lib/metrics";
import { useAuth } from "../store/useAuth";
import { useDashboardData } from "../store/useDashboardData";

function DashboardLayout() {
  const { user, logout } = useAuth();
  const { business, orders, feedback, loading } = useDashboardData();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    if (!business?.id) return undefined;
    let active = true;

    const loadNotifications = () => {
      api
        .getNotifications(business.id)
        .then((data) => {
          if (active) setNotifications(data.notifications || []);
        })
        .catch(() => {});
    };

    loadNotifications();
    const timer = window.setInterval(loadNotifications, 20000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [business?.id]);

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
  const unreadNotifications = notifications.filter((item) => !item.read).length;

  const openNotification = async (notification) => {
    setNotifications((current) =>
      current.map((item) =>
        item.id === notification.id ? { ...item, read: true } : item
      )
    );
    setNotificationsOpen(false);
    if (!notification.read) {
      api.readNotification(notification.id).catch(() => {});
    }
    if (notification.orderId) navigate("/dashboard/pedidos");
  };

  const readAllNotifications = async () => {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true }))
    );
    api.readAllNotifications(business.id).catch(() => {});
  };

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
    { to: "/dashboard/puntos", label: "Puntos detoque", icon: ScanLine },
    { to: "/dashboard/ingresos", label: "Ingresos", icon: Wallet },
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
          <div className="dash-notify">
            <button
              type="button"
              className={`dash-notify__trigger ${
                unreadNotifications > 0 ? "is-unread" : ""
              }`}
              onClick={() => setNotificationsOpen((value) => !value)}
              aria-expanded={notificationsOpen}
            >
              <Bell size={16} />
              Avisos
              {unreadNotifications > 0 && (
                <b>{unreadNotifications}</b>
              )}
            </button>

            {notificationsOpen && (
              <div className="dash-notify__panel">
                <header>
                  <strong>Avisos</strong>
                  <button
                    type="button"
                    onClick={readAllNotifications}
                    title="Marcar todos como leidos"
                  >
                    <CheckCheck size={15} />
                  </button>
                </header>
                {notifications.length === 0 ? (
                  <p>No hay avisos por ahora.</p>
                ) : (
                  <div className="dash-notify__list">
                    {notifications.map((notification) => (
                      <button
                        type="button"
                        key={notification.id}
                        className={notification.read ? "" : "is-unread"}
                        onClick={() => openNotification(notification)}
                      >
                        <strong>{notification.title}</strong>
                        <span>{notification.body}</span>
                        <small>
                          {relativeTime(new Date(notification.createdAt).getTime())}
                        </small>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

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
