import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowUpRight,
  ExternalLink,
  Eye,
  AtSign,
  MapPin,
  MessageCircle,
  MessageSquare,
  MousePointerClick,
  ScanLine,
  Phone,
  ShoppingBag,
  Star,
  TrendingUp,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";

import { useDashboardData } from "../../store/useDashboardData";
import {
  eventLabel,
  getMetrics,
  relativeTime,
  shortDate,
  startOfDay,
} from "../../lib/metrics";
import { formatCurrency, statusLabel } from "../../lib/orders";

const TYPE_ICONS = {
  whatsapp: MessageCircle,
  instagram: AtSign,
  review: Star,
  menu: UtensilsCrossed,
  location: MapPin,
  call: Phone,
  order: ShoppingBag,
  feedback: MessageSquare,
  course_cta: ExternalLink,
};

function Overview() {
  const { business, points, events, orders, feedback } = useDashboardData();
  const [days, setDays] = useState(7);
  const [todayStart] = useState(() => startOfDay(Date.now()));

  const metrics = useMemo(
    () => getMetrics(events, points, days),
    [events, points, days]
  );

  const businessOrders = useMemo(
    () =>
      orders
        .filter((order) => order.businessId === business.id)
        .sort((a, b) => b.createdAt - a.createdAt),
    [orders, business.id]
  );

  const todayOrders = businessOrders.filter(
    (order) => order.createdAt >= todayStart
  );
  const todaySales = todayOrders
    .filter(
      (order) =>
        order.status !== "cancelled" && order.paymentStatus === "paid"
    )
    .reduce((sum, order) => sum + order.totalCents, 0);
  const todayPending = todayOrders
    .filter(
      (order) =>
        order.status !== "cancelled" && order.paymentStatus !== "paid"
    )
    .reduce((sum, order) => sum + order.totalCents, 0);
  const newFeedback = feedback.filter(
    (item) => item.businessId === business.id && !item.published
  ).length;
  const recentOrders = businessOrders.slice(0, 5);

  const recent = useMemo(
    () => events.slice(0, 8).map((event) => ({
      ...event,
      pointName:
        points.find((point) => point.id === event.pointId)?.name ||
        "Acceso directo",
    })),
    [events, points]
  );

  const maxDay = Math.max(...metrics.series.map((day) => day.total), 1);
  const maxPoint = Math.max(...metrics.topPoints.map((point) => point.total), 1);
  const maxClick = Math.max(
    ...metrics.clickBreakdown.map((item) => item.total),
    1
  );
  const firstDay = metrics.series[0];
  const lastDay = metrics.series[metrics.series.length - 1];

  return (
    <div className="dash-page">
      <header className="dash-page__header">
        <div>
          <span className="dash-page__eyebrow">RESUMEN</span>
          <h1>Hola, {business.name}</h1>
          <p>Así están funcionando tus puntos digitales.</p>
        </div>

        <div className="dash-page__actions">
          <Link
            to={`/b/${business.slug}`}
            target="_blank"
            rel="noreferrer"
            className="dash-btn dash-btn--ghost"
          >
            <ExternalLink size={16} />
            Ver página
          </Link>

          <div className="dash-range">
            {[7, 14, 30].map((option) => (
              <button
                key={option}
                type="button"
                className={days === option ? "is-active" : ""}
                onClick={() => setDays(option)}
              >
                {option} días
              </button>
            ))}
          </div>
        </div>
      </header>

      <section className="dash-kpis">
        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--violet">
              <TrendingUp size={18} />
            </span>
            {metrics.change !== null && (
              <span
                className={`dash-kpi__change ${
                  metrics.change >= 0 ? "is-up" : "is-down"
                }`}
              >
                {metrics.change >= 0 ? (
                  <ArrowUpRight size={14} />
                ) : (
                  <ArrowDownRight size={14} />
                )}
                {Math.abs(metrics.change)}%
              </span>
            )}
          </div>
          <span className="dash-kpi__label">Interacciones</span>
          <strong>—</strong>
          <small>Disponible al activar el seguimiento</small>
        </article>

        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--blue">
              <Eye size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Visitas</span>
          <strong>—</strong>
          <small>Aperturas de la página</small>
        </article>

        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--green">
              <MousePointerClick size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Clics</span>
          <strong>—</strong>
          <small>WhatsApp, redes, catálogo y más</small>
        </article>

        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--amber">
              <ScanLine size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Puntos activos</span>
          <strong>
            {metrics.activePoints}
            <em>/{metrics.totalPoints}</em>
          </strong>
          <small>Dispositivos publicados</small>
        </article>
      </section>

      <section className="dash-kpis dash-kpis--triple">
        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--amber">
              <ShoppingBag size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Pedidos de hoy</span>
          <strong>{todayOrders.length}</strong>
          <small>
            {businessOrders.filter((order) => order.status === "pending").length}{" "}
            pendientes
          </small>
        </article>

        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--green">
              <Wallet size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Cobrado hoy</span>
          <strong>{formatCurrency(todaySales)}</strong>
          <small>{formatCurrency(todayPending)} por cobrar</small>
        </article>

        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--blue">
              <MessageSquare size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Experiencias nuevas</span>
          <strong>{newFeedback}</strong>
          <small>Pendientes de publicar</small>
        </article>
      </section>

      <div className="dash-grid">
        <section className="dash-card dash-card--chart">
          <div className="dash-card__header">
            <div>
              <span>Interacciones</span>
              <strong>Últimos {days} días</strong>
            </div>
            <span className="dash-legend">
              <i /> Total por día
            </span>
          </div>

          {metrics.total === 0 ? (
            <p className="dash-empty">
              Las métricas de interacciones estarán disponibles al conectar el
              seguimiento de eventos.
            </p>
          ) : (
            <div className="dash-chart">
              <div className="dash-chart__bars">
                {metrics.series.map((day) => (
                  <div className="dash-chart__bar" key={day.key}>
                    <span
                      style={{ height: `${(day.total / maxDay) * 100}%` }}
                      title={`${shortDate(day.date)} · ${day.total} interacciones`}
                    />
                  </div>
                ))}
              </div>

              <div className="dash-chart__axis">
                <span>{shortDate(firstDay.date)}</span>
                <span>
                  {shortDate(
                    metrics.series[Math.floor(metrics.series.length / 2)].date
                  )}
                </span>
                <span>{shortDate(lastDay.date)}</span>
              </div>
            </div>
          )}
        </section>

        <section className="dash-card dash-card--breakdown">
          <div className="dash-card__header">
            <div>
              <span>Acciones</span>
              <strong>Clics por tipo</strong>
            </div>
          </div>

          {metrics.clickBreakdown.length === 0 ? (
            <p className="dash-empty">Todavía no hay clics en este período.</p>
          ) : (
            <div className="dash-breakdown">
              {metrics.clickBreakdown.map((item) => {
                const Icon = TYPE_ICONS[item.type] || MousePointerClick;
                return (
                  <div className="dash-breakdown__row" key={item.type}>
                    <span className="dash-breakdown__label">
                      <Icon size={15} />
                      {eventLabel(item.type)}
                    </span>
                    <div className="dash-breakdown__track">
                      <span
                        style={{ width: `${(item.total / maxClick) * 100}%` }}
                      />
                    </div>
                    <strong>{item.total}</strong>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <div className="dash-grid dash-grid--wide">
        <section className="dash-card">
          <div className="dash-card__header">
            <div>
              <span>Rendimiento</span>
              <strong>Puntos más usados</strong>
            </div>
            <Link to="/dashboard/puntos" className="dash-card__link">
              Ver todos
            </Link>
          </div>

          {metrics.topPoints.length === 0 ? (
            <p className="dash-empty">Sin interacciones en este período.</p>
          ) : (
            <div className="dash-points">
              {metrics.topPoints.slice(0, 5).map((point) => (
                <div className="dash-points__row" key={point.id}>
                  <span className="dash-points__icon">
                    <ScanLine size={16} />
                  </span>
                  <div className="dash-points__info">
                    <strong>{point.name}</strong>
                    <span>{point.type === "TOQUE" ? "detoque" : point.type}</span>
                  </div>
                  <div className="dash-points__track">
                    <span
                      style={{ width: `${(point.total / maxPoint) * 100}%` }}
                    />
                  </div>
                  <strong className="dash-points__value">{point.total}</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dash-card">
          <div className="dash-card__header">
            <div>
              <span>En vivo</span>
              <strong>Actividad reciente</strong>
            </div>
          </div>

          <div className="dash-activity">
            {recent.map((event) => {
              const Icon = TYPE_ICONS[event.type] || Eye;
              return (
                <div className="dash-activity__row" key={event.id}>
                  <span
                    className={`dash-activity__icon ${
                      event.type === "view" ? "is-view" : "is-click"
                    }`}
                  >
                    <Icon size={15} />
                  </span>
                  <div>
                    <strong>
                      {event.type === "view"
                        ? "Visita a la página"
                        : eventLabel(event.type)}
                    </strong>
                    <span>{event.pointName}</span>
                  </div>
                  <small>{relativeTime(event.ts)}</small>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="dash-card">
        <div className="dash-card__header">
          <div>
            <span>Pedidos</span>
            <strong>Últimos pedidos</strong>
          </div>
          <Link to="/dashboard/pedidos" className="dash-card__link">
            Ver todos
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="dash-empty">
            Todavía no hay pedidos. Cuando un cliente compre, aparecerán acá.
          </p>
        ) : (
          <div className="dash-recent-orders">
            {recentOrders.map((order) => (
              <div className="dash-recent-orders__row" key={order.id}>
                <span className="dash-recent-orders__number">
                  #{order.number}
                </span>
                <div className="dash-recent-orders__info">
                  <strong>{order.customerName || "Cliente sin nombre"}</strong>
                  <span>{relativeTime(order.createdAt)}</span>
                </div>
                <span
                  className={`dash-order-status dash-order-status--${order.status}`}
                >
                  {statusLabel(order.status)}
                </span>
                <strong className="dash-recent-orders__total">
                  {formatCurrency(order.totalCents)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Overview;
