import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Landmark,
  Link2Off,
  Plus,
  RefreshCw,
  Trash2,
  Wallet,
} from "lucide-react";

import { api } from "../../lib/api";
import { formatCurrency } from "../../lib/orders";
import { useDashboardData } from "../../store/useDashboardData";

const PAYMENT_MODE_LABEL = {
  mp: "Solo Mercado Pago",
  coordinate: "Coordinar con el negocio",
  both: "Mercado Pago + coordinar",
};

const STATUS_LABEL = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  reconciled: "Conciliado",
  void: "Anulado",
};

function todayInput() {
  return new Date().toISOString().slice(0, 10);
}

function Finance() {
  const { business, updateBusiness } = useDashboardData();
  const [searchParams] = useSearchParams();
  const mpResult = searchParams.get("mp");
  const [movements, setMovements] = useState([]);
  const [categories, setCategories] = useState([]);
  const [summary, setSummary] = useState({
    incomeCents: 0,
    expenseCents: 0,
    balanceCents: 0,
    pendingCents: 0,
  });
  const [mpStatus, setMpStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    kind: "expense",
    concept: "",
    amount: "",
    method: "cash",
    categoryId: "",
    status: "confirmed",
    note: "",
    occurredAt: todayInput(),
  });
  const [categoryForm, setCategoryForm] = useState({
    name: "",
    kind: "expense",
  });
  const [paymentMode, setPaymentMode] = useState(
    business?.paymentMode || "coordinate"
  );

  const refresh = async () => {
    if (!business?.id) return;
    setLoading(true);
    setError("");
    try {
      const [cash, mp] = await Promise.all([
        api.getCash(business.id),
        api.getMercadoPagoStatus(business.id).catch(() => null),
      ]);
      setMovements(cash.movements || []);
      setCategories(cash.categories || []);
      setSummary(cash.summary);
      setMpStatus(mp);
      setPaymentMode(business.paymentMode || "coordinate");
    } catch (err) {
      setError(err?.message || "No pudimos cargar ingresos y egresos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!business?.id) return undefined;
    let active = true;

    Promise.all([
      api.getCash(business.id),
      api.getMercadoPagoStatus(business.id).catch(() => null),
    ])
      .then(([cash, mp]) => {
        if (!active) return;
        setMovements(cash.movements || []);
        setCategories(cash.categories || []);
        setSummary(cash.summary);
        setMpStatus(mp);
        setPaymentMode(business.paymentMode || "coordinate");
      })
      .catch((err) => {
        if (active) {
          setError(err?.message || "No pudimos cargar ingresos y egresos.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [business?.id, business?.paymentMode]);

  const expenseCategories = useMemo(
    () => categories.filter((category) => category.kind === "expense"),
    [categories]
  );
  const incomeCategories = useMemo(
    () => categories.filter((category) => category.kind === "income"),
    [categories]
  );

  const addMovement = async (event) => {
    event.preventDefault();
    if (!business?.id || busy) return;
    const amountCents = Math.round(Number(form.amount) * 100);
    if (!form.concept.trim() || !Number.isFinite(amountCents) || amountCents <= 0) {
      setError("Completá concepto y un monto mayor a cero.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      await api.addCashMovement(business.id, {
        kind: form.kind,
        concept: form.concept.trim(),
        amountCents,
        method: form.method,
        categoryId: form.categoryId || null,
        status: form.status,
        note: form.note.trim(),
        occurredAt: new Date(`${form.occurredAt}T12:00:00`).toISOString(),
      });
      setForm({
        ...form,
        concept: "",
        amount: "",
        note: "",
        categoryId: "",
        occurredAt: todayInput(),
      });
      await refresh();
    } catch (err) {
      setError(err?.message || "No pudimos guardar el movimiento.");
    } finally {
      setBusy(false);
    }
  };

  const addCategory = async (event) => {
    event.preventDefault();
    if (!business?.id || !categoryForm.name.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      await api.addCashCategory(business.id, {
        name: categoryForm.name.trim(),
        kind: categoryForm.kind,
      });
      setCategoryForm({ ...categoryForm, name: "" });
      await refresh();
    } catch (err) {
      setError(err?.message || "No pudimos crear la categoría.");
    } finally {
      setBusy(false);
    }
  };

  const updateMovement = async (movementId, patch) => {
    setError("");
    try {
      await api.updateCashMovement(movementId, patch);
      await refresh();
    } catch (err) {
      setError(err?.message || "No pudimos actualizar el movimiento.");
    }
  };

  const reconcile = async (movementId) => {
    await updateMovement(movementId, { status: "reconciled" });
  };

  const removeMovement = async (movement) => {
    if (!window.confirm(`¿Eliminar "${movement.concept}"?`)) return;
    setError("");
    try {
      await api.deleteCashMovement(movement.id);
      await refresh();
    } catch (err) {
      setError(err?.message || "No pudimos eliminar el movimiento.");
    }
  };

  const connectMp = async () => {
    setError("");
    try {
      const { url } = await api.connectMercadoPago(business.id);
      window.location.assign(url);
    } catch (err) {
      setError(
        err?.message || "No pudimos iniciar la conexión con Mercado Pago."
      );
    }
  };

  const disconnectMp = async () => {
    if (!window.confirm("¿Desconectar la cuenta de Mercado Pago de este negocio?")) {
      return;
    }
    setError("");
    try {
      await api.disconnectMercadoPago(business.id);
      await refresh();
    } catch (err) {
      setError(err?.message || "No pudimos desconectar Mercado Pago.");
    }
  };

  const savePaymentMode = async () => {
    setError("");
    try {
      await updateBusiness({ paymentMode });
    } catch (err) {
      setError(err?.message || "No pudimos guardar el modo de cobro.");
    }
  };

  const selectedCategories =
    form.kind === "income" ? incomeCategories : expenseCategories;

  return (
    <div className="dash-page">
      <header className="dash-page__header">
        <div>
          <span className="dash-page__eyebrow">INGRESOS Y EGRESOS</span>
          <h1>Caja del negocio</h1>
          <p>
            Registrá cobros manuales, gastos y conciliá los pagos de Mercado
            Pago.
          </p>
        </div>
        <div className="dash-page__actions">
          <button
            type="button"
            className="dash-btn dash-btn--ghost"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Actualizar
          </button>
        </div>
      </header>

      {mpResult === "connected" && (
        <p className="dash-finance-message is-success">
          <CheckCircle2 size={16} />
          Mercado Pago quedó conectado.
        </p>
      )}
      {mpResult === "error" && (
        <p className="dash-finance-message is-error">
          No pudimos conectar Mercado Pago. Intentá de nuevo.
        </p>
      )}
      {error && (
        <p className="dash-finance-message is-error" role="alert">
          {error}
        </p>
      )}

      <section className="dash-kpis">
        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--green">
              <ArrowUpRight size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Ingresos</span>
          <strong>{formatCurrency(summary.incomeCents)}</strong>
          <small>MP y cobros manuales</small>
        </article>

        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--amber">
              <ArrowDownRight size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Egresos</span>
          <strong>{formatCurrency(summary.expenseCents)}</strong>
          <small>Gastos registrados</small>
        </article>

        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--blue">
              <Wallet size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Saldo</span>
          <strong>{formatCurrency(summary.balanceCents)}</strong>
          <small>Ingresos menos egresos</small>
        </article>

        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--violet">
              <Landmark size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Por conciliar</span>
          <strong>{formatCurrency(summary.pendingCents)}</strong>
          <small>Movimientos pendientes</small>
        </article>
      </section>

      <div className="dash-finance-grid">
        <section className="dash-card">
          <div className="dash-card__header">
            <div>
              <span>Mercado Pago</span>
              <strong>Conexión del negocio</strong>
            </div>
            <span
              className={`dash-mp-badge ${
                mpStatus?.connected ? "is-connected" : ""
              }`}
            >
              {mpStatus?.connected ? "Conectado" : "Sin conectar"}
            </span>
          </div>

          {mpStatus?.connected ? (
            <div className="dash-mp-card">
              <span>
                <CheckCircle2 size={18} />
                Cuenta conectada
                {mpStatus.account?.liveMode ? " en producción" : " en pruebas"}
              </span>
              <small>
                ID de usuario MP: {mpStatus.account?.mpUserId || "No informado"}
              </small>
              <button
                type="button"
                className="dash-btn dash-btn--small"
                onClick={disconnectMp}
              >
                <Link2Off size={14} />
                Desconectar
              </button>
            </div>
          ) : (
            <div className="dash-mp-card">
              <p>
                Conectá la cuenta de Mercado Pago del negocio para cobrar online.
                El dinero se acredita directamente en esa cuenta.
              </p>
              {mpStatus && !mpStatus.configured && (
                <small>
                  Falta configurar MP_CLIENT_ID y MP_CLIENT_SECRET en el
                  servidor.
                </small>
              )}
              <button
                type="button"
                className="dash-btn dash-btn--primary"
                onClick={connectMp}
                disabled={mpStatus && !mpStatus.configured}
              >
                Conectar Mercado Pago
              </button>
            </div>
          )}

          <div className="dash-field-grid dash-finance-mode">
            <label className="is-wide">
              <span>Modo de cobro en la página pública</span>
              <select
                value={paymentMode}
                onChange={(event) => setPaymentMode(event.target.value)}
              >
                {Object.entries(PAYMENT_MODE_LABEL).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button
            type="button"
            className="dash-btn dash-btn--primary"
            onClick={savePaymentMode}
          >
            Guardar modo de cobro
          </button>
        </section>

        <section className="dash-card">
          <div className="dash-card__header">
            <div>
              <span>Nuevo movimiento</span>
              <strong>Cargar ingreso o egreso</strong>
            </div>
          </div>

          <form className="dash-cash-form" onSubmit={addMovement}>
            <div className="dash-field-grid">
              <label>
                <span>Tipo</span>
                <select
                  value={form.kind}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      kind: event.target.value,
                      categoryId: "",
                    })
                  }
                >
                  <option value="expense">Egreso</option>
                  <option value="income">Ingreso</option>
                </select>
              </label>
              <label>
                <span>Fecha</span>
                <input
                  type="date"
                  value={form.occurredAt}
                  onChange={(event) =>
                    setForm({ ...form, occurredAt: event.target.value })
                  }
                />
              </label>
              <label className="is-wide">
                <span>Concepto</span>
                <input
                  value={form.concept}
                  onChange={(event) =>
                    setForm({ ...form, concept: event.target.value })
                  }
                  placeholder="Ej: Insumos, alquiler, venta manual"
                  required
                />
              </label>
              <label>
                <span>Monto</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={(event) =>
                    setForm({ ...form, amount: event.target.value })
                  }
                  placeholder="0,00"
                  required
                />
              </label>
              <label>
                <span>Medio</span>
                <select
                  value={form.method}
                  onChange={(event) =>
                    setForm({ ...form, method: event.target.value })
                  }
                >
                  <option value="cash">Efectivo</option>
                  <option value="transfer">Transferencia</option>
                  <option value="mercadopago">Mercado Pago</option>
                  <option value="other">Otro</option>
                </select>
              </label>
              <label>
                <span>Categoría (opcional)</span>
                <select
                  value={form.categoryId}
                  onChange={(event) =>
                    setForm({ ...form, categoryId: event.target.value })
                  }
                >
                  <option value="">Sin categoría</option>
                  {selectedCategories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span>Estado</span>
                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm({ ...form, status: event.target.value })
                  }
                >
                  <option value="confirmed">Confirmado</option>
                  <option value="pending">Pendiente</option>
                </select>
              </label>
              <label className="is-wide">
                <span>Nota (opcional)</span>
                <input
                  value={form.note}
                  onChange={(event) =>
                    setForm({ ...form, note: event.target.value })
                  }
                  placeholder="Detalle del movimiento"
                />
              </label>
            </div>

            <button
              type="submit"
              className="dash-btn dash-btn--primary"
              disabled={busy}
            >
              <Plus size={15} />
              Guardar movimiento
            </button>
          </form>
        </section>
      </div>

      <div className="dash-finance-grid">
        <section className="dash-card">
          <div className="dash-card__header">
            <div>
              <span>Categorías</span>
              <strong>Egresos e ingresos</strong>
            </div>
          </div>

          <form className="dash-category-form" onSubmit={addCategory}>
            <input
              value={categoryForm.name}
              onChange={(event) =>
                setCategoryForm({ ...categoryForm, name: event.target.value })
              }
              placeholder="Ej: Insumos"
              required
            />
            <select
              value={categoryForm.kind}
              onChange={(event) =>
                setCategoryForm({ ...categoryForm, kind: event.target.value })
              }
            >
              <option value="expense">Egreso</option>
              <option value="income">Ingreso</option>
            </select>
            <button type="submit" className="dash-btn dash-btn--small">
              <Plus size={14} />
              Agregar
            </button>
          </form>

          <div className="dash-category-list">
            {categories.length === 0 ? (
              <p className="dash-hint">
                Las categorías son opcionales. Podés crear las que uses.
              </p>
            ) : (
              categories.map((category) => (
                <span
                  key={category.id}
                  className={`dash-category-chip is-${category.kind}`}
                >
                  {category.name}
                  <button
                    type="button"
                    onClick={async () => {
                      if (
                        window.confirm(
                          `¿Eliminar la categoría "${category.name}"?`
                        )
                      ) {
                        await api.deleteCashCategory(category.id);
                        await refresh();
                      }
                    }}
                    aria-label={`Eliminar ${category.name}`}
                  >
                    ×
                  </button>
                </span>
              ))
            )}
          </div>
        </section>

        <section className="dash-card">
          <div className="dash-card__header">
            <div>
              <span>Ayuda</span>
              <strong>Cómo funciona la caja</strong>
            </div>
          </div>
          <ul className="dash-finance-help">
            <li>Los pagos aprobados de Mercado Pago entran solos.</li>
            <li>Los cobros en efectivo o transferencia se cargan acá.</li>
            <li>El concepto del egreso es obligatorio; la categoría es opcional.</li>
            <li>Conciliar confirma que el movimiento coincide con la realidad.</li>
          </ul>
        </section>
      </div>

      <section className="dash-card">
        <div className="dash-card__header">
          <div>
            <span>Movimientos</span>
            <strong>Últimos registros</strong>
          </div>
          <span>{movements.length} en total</span>
        </div>

        {loading ? (
          <p className="dash-empty">Cargando caja…</p>
        ) : movements.length === 0 ? (
          <p className="dash-empty">
            Todavía no hay ingresos ni egresos registrados.
          </p>
        ) : (
          <div className="dash-cash-list">
            {movements.map((movement) => (
              <article
                className={`dash-cash-row is-${movement.kind} ${
                  movement.status === "void" ? "is-void" : ""
                }`}
                key={movement.id}
              >
                <span className="dash-cash-row__icon">
                  {movement.kind === "income" ? (
                    <ArrowUpRight size={16} />
                  ) : (
                    <ArrowDownRight size={16} />
                  )}
                </span>
                <div className="dash-cash-row__info">
                  <strong>{movement.concept}</strong>
                  <span>
                    {new Date(movement.occurredAt).toLocaleDateString("es-AR")}
                    {movement.category?.name
                      ? ` · ${movement.category.name}`
                      : ""}
                    {movement.method ? ` · ${movement.method}` : ""}
                  </span>
                </div>
                <span
                  className={`dash-cash-row__status is-${movement.status}`}
                >
                  {STATUS_LABEL[movement.status] || movement.status}
                </span>
                <strong className="dash-cash-row__amount">
                  {movement.kind === "income" ? "+" : "-"}
                  {formatCurrency(movement.amountCents)}
                </strong>
                <div className="dash-cash-row__actions">
                  {movement.status !== "reconciled" &&
                    movement.status !== "void" && (
                      <button
                        type="button"
                        className="dash-btn dash-btn--small"
                        onClick={() => reconcile(movement.id)}
                      >
                        Conciliar
                      </button>
                    )}
                  {movement.status !== "void" && (
                    <button
                      type="button"
                      className="dash-btn dash-btn--small"
                      onClick={() =>
                        updateMovement(movement.id, { status: "void" })
                      }
                    >
                      Anular
                    </button>
                  )}
                  {!movement.paymentId && (
                    <button
                      type="button"
                      className="dash-icon-btn is-danger"
                      onClick={() => removeMovement(movement)}
                      aria-label="Eliminar movimiento"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Finance;
