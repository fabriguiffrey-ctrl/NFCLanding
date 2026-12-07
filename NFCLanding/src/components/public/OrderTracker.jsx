import { BellRing, X } from "lucide-react";

import {
  FULFILLMENT_MODE,
  formatCurrency,
  paymentMethodLabel,
  paymentStatusLabel,
  paymentStatusTone,
  statusLabel,
} from "../../lib/orders";

function OrderTracker({ order, onDismiss }) {
  if (!order) return null;

  return (
    <section
      className={`biz-tracker biz-tracker--${order.status}`}
      aria-live="polite"
    >
      <header className="biz-tracker__header">
        <span className="biz-tracker__title">
          <BellRing size={16} />
          Pedido #{order.number}
        </span>
        <span className={`biz-status biz-status--${order.status}`}>
          {statusLabel(order.status)}
        </span>
        {onDismiss && (
          <button
            type="button"
            className="biz-tracker__close"
            onClick={onDismiss}
            aria-label="Ocultar seguimiento"
          >
            <X size={15} />
          </button>
        )}
      </header>

      <p className="biz-tracker__message">{order.statusMessage}</p>

      <div className="biz-tracker__meta">
        <span>
          {FULFILLMENT_MODE[order.fulfillment]?.short || "Mostrador"}
        </span>
        <span>{formatCurrency(order.totalCents)}</span>
        <span
          className={`biz-payment-status is-${paymentStatusTone(
            order.paymentStatus
          )}`}
        >
          {paymentStatusLabel(order.paymentStatus)}
          {order.paymentMethod && order.paymentStatus === "paid"
            ? ` · ${paymentMethodLabel(order.paymentMethod)}`
            : ""}
        </span>
      </div>
    </section>
  );
}

export default OrderTracker;
