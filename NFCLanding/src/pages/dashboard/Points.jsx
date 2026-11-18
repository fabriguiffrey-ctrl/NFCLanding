import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  MapPin,
  Nfc,
  Plus,
  QrCode,
  Trash2,
} from "lucide-react";

import { useApp } from "../../store/useApp";
import { formatNumber } from "../../lib/metrics";

function Points() {
  const {
    business,
    points,
    events,
    addPoint,
    updatePoint,
    deletePoint,
  } = useApp();
  const [form, setForm] = useState({
    name: "",
    location: "",
    type: "NFC",
  });
  const [copied, setCopied] = useState(null);

  const usage = useMemo(() => {
    const map = new Map();
    events.forEach((event) => {
      if (!event.pointId) return;
      map.set(event.pointId, (map.get(event.pointId) || 0) + 1);
    });
    return map;
  }, [events]);

  const publicLink = (point) =>
    `${window.location.origin}/t/${point.code}`;

  const directLink = (point) =>
    `/b/${business.slug}?p=${point.id}`;

  const handleAdd = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    addPoint({
      name: form.name.trim(),
      location: form.location.trim(),
      type: form.type,
    });
    setForm({ name: "", location: "", type: "NFC" });
  };

  const handleCopy = async (point) => {
    const link = publicLink(point);
    try {
      await navigator.clipboard.writeText(link);
      setCopied(point.id);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      window.prompt("Copiá el enlace del punto:", link);
    }
  };

  const handleDelete = (point) => {
    const confirmed = window.confirm(
      `¿Eliminar el punto "${point.name}"? Esta acción no se puede deshacer.`
    );
    if (confirmed) deletePoint(point.id);
  };

  return (
    <div className="dash-page">
      <header className="dash-page__header">
        <div>
          <span className="dash-page__eyebrow">PUNTOS DIGITALES</span>
          <h1>Puntos NFC y QR</h1>
          <p>Administrá los dispositivos que conectan clientes con tu negocio.</p>
        </div>
      </header>

      <div className="dash-points-layout">
        <section className="dash-card">
          <div className="dash-card__header">
            <div>
              <span>Dispositivos</span>
              <strong>{points.length} puntos configurados</strong>
            </div>
          </div>

          <div className="dash-point-list">
            {points.map((point) => {
              const Icon = point.type === "QR" ? QrCode : Nfc;
              const total = usage.get(point.id) || 0;

              return (
                <article className="dash-point-item" key={point.id}>
                  <span
                    className={`dash-point-item__icon ${
                      point.active ? "" : "is-off"
                    }`}
                  >
                    <Icon size={20} />
                  </span>

                  <div className="dash-point-item__info">
                    <strong>{point.name}</strong>
                    <span>
                      {point.type}
                      {point.location ? ` · ${point.location}` : ""} · /t/
                      {point.code}
                    </span>
                  </div>

                  <div className="dash-point-item__stat">
                    <strong>{formatNumber(total)}</strong>
                    <span>interacciones</span>
                  </div>

                  <button
                    type="button"
                    className={`dash-switch ${point.active ? "is-on" : ""}`}
                    onClick={() =>
                      updatePoint(point.id, { active: !point.active })
                    }
                    aria-pressed={point.active}
                    title={
                      point.active ? "Desactivar punto" : "Activar punto"
                    }
                  >
                    <span />
                  </button>

                  <div className="dash-point-item__actions">
                    <button
                      type="button"
                      onClick={() => handleCopy(point)}
                      title="Copiar enlace"
                    >
                      {copied === point.id ? (
                        <Check size={16} />
                      ) : (
                        <Copy size={16} />
                      )}
                    </button>

                    <a
                      href={directLink(point)}
                      target="_blank"
                      rel="noreferrer"
                      title="Probar toque NFC"
                    >
                      <ExternalLink size={16} />
                    </a>

                    <button
                      type="button"
                      className="is-danger"
                      onClick={() => handleDelete(point)}
                      title="Eliminar punto"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="dash-card dash-point-form">
          <div className="dash-card__header">
            <div>
              <span>Agregar</span>
              <strong>Nuevo punto</strong>
            </div>
          </div>

          <form onSubmit={handleAdd}>
            <label>
              <span>Nombre</span>
              <input
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                placeholder="Ej: Mesa 3"
                required
              />
            </label>

            <label>
              <span>Ubicación</span>
              <div className="dash-input-icon">
                <MapPin size={15} />
                <input
                  value={form.location}
                  onChange={(event) =>
                    setForm({ ...form, location: event.target.value })
                  }
                  placeholder="Ej: Salón principal"
                />
              </div>
            </label>

            <label>
              <span>Tipo</span>
              <select
                value={form.type}
                onChange={(event) =>
                  setForm({ ...form, type: event.target.value })
                }
              >
                <option value="NFC">NFC</option>
                <option value="QR">QR</option>
              </select>
            </label>

            <button type="submit" className="dash-btn dash-btn--primary">
              <Plus size={16} />
              Agregar punto
            </button>
          </form>

          <p className="dash-hint">
            Cada punto tiene un enlace único. En una instalación real, ese enlace
            se graba en el chip NFC o se genera como QR.
          </p>
        </aside>
      </div>
    </div>
  );
}

export default Points;
