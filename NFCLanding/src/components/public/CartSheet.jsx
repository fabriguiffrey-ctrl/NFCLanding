import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, Truck, Store, X } from "lucide-react";

import { FULFILLMENT_MODE, formatCurrency } from "../../lib/orders";

function CartSheet({
  open,
  lines,
  totalCents,
  fulfillment,
  fulfillmentModes,
  customerName,
  customerPhone,
  address,
  note,
  error,
  placing,
  paymentMode,
  canPayOnline,
  canCoordinate,
  onClose,
  onIncrement,
  onDecrement,
  onRemove,
  onFulfillmentChange,
  onCustomerNameChange,
  onCustomerPhoneChange,
  onAddressChange,
  onNoteChange,
  onConfirm,
}) {
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const needsDelivery = fulfillment === "delivery";

  return (
    <div
      className="biz-cart"
      role="dialog"
      aria-modal="true"
      aria-label="Tu pedido"
    >
      <button
        type="button"
        className="biz-cart__overlay"
        onClick={onClose}
        aria-label="Cerrar carrito"
      />

      <div className="biz-cart__panel">
        <header className="biz-cart__header">
          <span className="biz-cart__title">
            <ShoppingBag size={18} />
            Tu pedido
          </span>
          <button
            type="button"
            className="biz-cart__close"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        </header>

        {lines.length === 0 ? (
          <p className="biz-cart__empty">
            Todavía no agregaste productos. Volvé al menú y sumá lo que quieras.
          </p>
        ) : (
          <>
            <div className="biz-cart__lines">
              {lines.map((line) => (
                <article className="biz-cart-line" key={line.menuItemId}>
                  <div className="biz-cart-line__info">
                    <strong>{line.name}</strong>
                    <span>{formatCurrency(line.priceCents)} c/u</span>
                  </div>

                  <div className="biz-cart-line__controls">
                    <button
                      type="button"
                      onClick={() => onDecrement(line.menuItemId)}
                      aria-label={`Quitar uno de ${line.name}`}
                    >
                      <Minus size={14} />
                    </button>
                    <b>{line.qty}</b>
                    <button
                      type="button"
                      onClick={() => onIncrement(line.menuItemId)}
                      aria-label={`Agregar uno de ${line.name}`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <div className="biz-cart-line__end">
                    <span>{formatCurrency(line.totalCents)}</span>
                    <button
                      type="button"
                      className="biz-cart-line__remove"
                      onClick={() => onRemove(line.menuItemId)}
                      aria-label={`Eliminar ${line.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <div className="biz-cart__section">
              <span className="biz-cart__label">¿Cómo lo querés recibir?</span>
              <div className="biz-cart__modes">
                {fulfillmentModes.map((mode) => {
                  const meta = FULFILLMENT_MODE[mode];
                  if (!meta) return null;
                  const Icon = mode === "delivery" ? Truck : Store;
                  return (
                    <button
                      key={mode}
                      type="button"
                      className={`biz-cart__mode ${
                        fulfillment === mode ? "is-active" : ""
                      }`}
                      onClick={() => onFulfillmentChange(mode)}
                    >
                      <Icon size={16} />
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="biz-cart__section biz-cart__fields">
              <label>
                <span>
                  Nombre {needsDelivery ? "" : "(opcional)"}
                </span>
                <input
                  value={customerName}
                  onChange={(event) =>
                    onCustomerNameChange(event.target.value)
                  }
                  placeholder="¿A nombre de quién?"
                />
              </label>

              {needsDelivery && (
                <>
                  <label>
                    <span>Teléfono</span>
                    <input
                      value={customerPhone}
                      onChange={(event) =>
                        onCustomerPhoneChange(event.target.value)
                      }
                      placeholder="11 5555 5555"
                    />
                  </label>
                  <label>
                    <span>Dirección de entrega</span>
                    <input
                      value={address}
                      onChange={(event) => onAddressChange(event.target.value)}
                      placeholder="Calle, número, piso"
                    />
                  </label>
                </>
              )}

              <label>
                <span>Nota (opcional)</span>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(event) => onNoteChange(event.target.value)}
                  placeholder="Sin azúcar, timbre, indicaciones..."
                />
              </label>
            </div>

            {error && <p className="biz-cart__error">{error}</p>}

            <div className="biz-cart__total">
              <span>Total</span>
              <strong>{formatCurrency(totalCents)}</strong>
            </div>

            <div className="biz-cart__payment-actions">
              {canPayOnline && (
                <button
                  type="button"
                  className="biz-cart__confirm"
                  disabled={placing}
                  onClick={() => onConfirm("mp")}
                >
                  {placing ? "Procesando..." : "Pagar con Mercado Pago"}
                </button>
              )}
              {canCoordinate && (
                <button
                  type="button"
                  className={`biz-cart__confirm ${
                    canPayOnline ? "is-secondary" : ""
                  }`}
                  disabled={placing}
                  onClick={() => onConfirm("coordinate")}
                >
                  {placing ? "Procesando..." : "Coordinar con el negocio"}
                </button>
              )}
            </div>
            <p className="biz-cart__hint">
              {canPayOnline
                ? "El pago online se acredita directamente en la cuenta del negocio."
                : paymentMode === "mp"
                  ? "El negocio todavía no conectó Mercado Pago. Podés coordinar el pago."
                  : "El pago se coordina directamente con el negocio."}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default CartSheet;
