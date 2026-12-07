import { useMemo, useState } from "react";
import {
  ArrowRight,
  Inbox,
  Radio,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";

import { api } from "../../lib/api";
import { useDashboardData } from "../../store/useDashboardData";
import { relativeTime, startOfDay } from "../../lib/metrics";
import {
  FULFILLMENT_MODE,
  ORDER_STATUS,
  ORDER_STATUS_ORDER,
  formatCurrency,
  nextStatuses,
  paymentMethodLabel,
  paymentStatusLabel,
  paymentStatusTone,
  statusLabel,
} from "../../lib/orders";

const STATUS_FILTERS = [
  { key: "all", label: "Todos" },
  ...ORDER_STATUS_ORDER.map((status) => ({
    key: status,
    label: ORDER_STATUS[status].short,
  })),
];

const MODE_FILTERS = [
  { key: "all", label: "Todos" },
  { key: "pickup", label: "Mostrador" },
  { key: "delivery", label: "Delivery" },
];

function OrderCard({ order, pointName, onStatus, onPayment }) {
  const [message, setMessage] = useState(order.statusMessage || "");
  const [dirty, setDirty] = useState(false);

  const nexts = nextStatuses(order);
  const advance = nexts.filter((status) => status !== "cancelled");
  const canCancel = nexts.includes("cancelled");
  const ModeIcon = order.fulfillment === "delivery" ? Truck : Store;

  const apply = (status) => {
    if (
      status === "cancelled" &&
      !window.confirm(`¿Cancelar el pedido #${order.number}?`)
    ) {
      return;
    }
    onStatus(order.id, status, dirty ? message.trim() : undefined);
  };

  const markPaid = (method) => {
    if (
      !window.confirm(
        `¿Marcar el pedido #${order.number} como cobrado en ${paymentMethodLabel(
          method
        ).toLowerCase()}?`
      )
    ) {
      return;
    }
    onPayment(order.id, {
      action: "mark_paid",
      method,
      note: dirty ? message.trim() : "",
    });
  };

  return (
    <article
      className={`dash-order-card ${
        order.status === "pending" ? "is-new" : ""
      }`}
    >
      <header className="dash-order-card__header">
        <div>
          <strong>Pedido #{order.number}</strong>
          <span>{relativeTime(order.createdAt)}</span>
        </div>
        <span className={`dash-order-status dash-order-status--${order.status}`}>
          {statusLabel(order.status)}
        </span>
      </header>

      <div className="dash-order-card__meta">
        <span>
          <ModeIcon size={14} />
          {FULFILLMENT_MODE[order.fulfillment]?.short || "Mostrador"}
        </span>
        <span>{pointName || "Acceso directo"}</span>
        <span>{order.customerName || "Cliente sin nombre"}</span>
        <span
          className={`dash-payment-status is-${paymentStatusTone(
            order.paymentStatus
          )}`}
        >
          {paymentStatusLabel(order.paymentStatus)}
          {order.paymentStatus === "paid"
            ? ` · ${paymentMethodLabel(order.paymentMethod)}`
            : ""}
        </span>
      </div>

      <div className="dash-order-card__items">
        {order.items.map((item) => (
          <div className="dash-order-item" key={item.menuItemId}>
            <span>
              <b>{item.qty}×</b> {item.name}
            </span>
            <strong>{formatCurrency(item.totalCents)}</strong>
          </div>
        ))}
      </div>

      {order.fulfillment === "delivery" && order.address && (
        <p className="dash-order-card__address">
          <Truck size={14} />
          {order.address}
          {order.customerPhone ? ` · ${order.customerPhone}` : ""}
        </p>
      )}

      {order.note && (
        <p className="dash-order-card__note">
          <strong>Nota del cliente:</strong> {order.note}
        </p>
      )}

      <div className="dash-order-card__total">
        <span>Total</span>
        <strong>{formatCurrency(order.totalCents)}</strong>
      </div>

      {order.totalCents > 0 && order.paymentStatus !== "paid" && (
        <div className="dash-order-card__payment-actions">
          <span>Registrar cobro</span>
          <button
            type="button"
            className="dash-btn dash-btn--small dash-btn--primary"
            onClick={() => markPaid("cash")}
          >
            Efectivo
          </button>
          <button
            type="button"
            className="dash-btn dash-btn--small"
            onClick={() => markPaid("transfer")}
          >
            Transferencia
          </button>
          {order.paymentStatus !== "pending_verification" && (
            <button
              type="button"
              className="dash-btn dash-btn--small"
              onClick={() =>
                onPayment(order.id, {
                  action: "mark_pending",
                  method: "cash",
                })
              }
            >
              Dejar pendiente
            </button>
          )}
        </div>
      )}

      {nexts.length === 0 ? (
        <p className="dash-order-card__closed">
          Pedido cerrado. No requiere más acciones.
        </p>
      ) : (
        <div className="dash-order-card__actions">
          <label className="dash-order-card__message">
            <span>Mensaje para el cliente</span>
            <textarea
              rows={2}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                setDirty(true);
              }}
            />
          </label>

          <div className="dash-order-card__buttons">
            {advance.map((status) => (
              <button
                key={status}
                type="button"
                className="dash-btn dash-btn--primary"
                onClick={() => apply(status)}
              >
                <ArrowRight size={14} />
                {ORDER_STATUS[status].label}
              </button>
            ))}

            {canCancel && (
              <button
                type="button"
                className="dash-btn dash-order-card__cancel"
                onClick={() => apply("cancelled")}
              >
                Cancelar
              </button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

function Orders() {
  const {
    business,
    points,
    orders,
    updateOrderStatus,
    reload,
  } = useDashboardData();
  const [statusFilter, setStatusFilter] = useState("all");
  const [modeFilter, setModeFilter] = useState("all");
  const [todayStart] = useState(() => startOfDay(Date.now()));

  const businessOrders = useMemo(
    () =>
      orders
        .filter((order) => order.businessId === business.id)
        .sort((a, b) => b.createdAt - a.createdAt),
    [orders, business.id]
  );

  const filtered = useMemo(
    () =>
      businessOrders.filter((order) => {
        if (statusFilter !== "all" && order.status !== statusFilter) {
          return false;
        }
        if (modeFilter !== "all" && order.fulfillment !== modeFilter) {
          return false;
        }
        return true;
      }),
    [businessOrders, statusFilter, modeFilter]
  );

  const pending = businessOrders.filter(
    (order) => order.status === "pending"
  ).length;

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

  const countFor = (status) =>
    status === "all"
      ? businessOrders.length
      : businessOrders.filter((order) => order.status === status).length;

  const pointName = (id) =>
    points.find((point) => point.id === id)?.name || "Acceso directo";

  const recordPayment = async (orderId, payload) => {
    await api.recordOrderPayment(orderId, payload);
    await reload();
  };

  return (
    <div className="dash-page">
      <header className="dash-page__header">
        <div>
          <span className="dash-page__eyebrow">PEDIDOS</span>
          <h1>Pedidos en vivo</h1>
          <p>Recibí, prepará y actualizá el estado de cada pedido.</p>
        </div>

        <div className="dash-page__actions">
          <span className={`dash-live ${pending > 0 ? "is-busy" : ""}`}>
            <Radio size={14} />
            {pending > 0 ? `${pending} pendientes` : "En vivo"}
          </span>
        </div>
      </header>

      <section className="dash-kpis dash-kpis--triple">
        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--amber">
              <ShoppingBag size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Pedidos pendientes</span>
          <strong>{pending}</strong>
          <small>Esperando preparación</small>
        </article>

        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--blue">
              <Radio size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Pedidos de hoy</span>
          <strong>{todayOrders.length}</strong>
          <small>Incluye todos los estados</small>
        </article>

        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--green">
              <Store size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Cobrado hoy</span>
          <strong>{formatCurrency(todaySales)}</strong>
          <small>{formatCurrency(todayPending)} por cobrar</small>
        </article>
      </section>

      <div className="dash-filter-block">
        <div className="dash-filters">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className={statusFilter === filter.key ? "is-active" : ""}
              onClick={() => setStatusFilter(filter.key)}
            >
              {filter.label}
              <b>{countFor(filter.key)}</b>
            </button>
          ))}
        </div>

        <div className="dash-filters dash-filters--compact">
          {MODE_FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className={modeFilter === filter.key ? "is-active" : ""}
              onClick={() => setModeFilter(filter.key)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="dash-card">
          <p className="dash-empty">
            <Inbox size={18} /> No hay pedidos con este filtro.
          </p>
        </div>
      ) : (
        <div className="dash-orders">
          {filtered.map((order) => (
            <OrderCard
              key={`${order.id}-${order.status}`}
              order={order}
              pointName={pointName(order.pointId)}
              onStatus={updateOrderStatus}
              onPayment={recordPayment}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default Orders;
