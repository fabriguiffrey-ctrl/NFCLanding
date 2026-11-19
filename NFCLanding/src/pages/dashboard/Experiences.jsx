import { useMemo, useState } from "react";
import { MessageSquare, Star, Trash2 } from "lucide-react";

import { useDashboardData } from "../../store/useDashboardData";
import { averageRating } from "../../lib/feedback";
import { relativeTime } from "../../lib/metrics";

const FILTERS = [
  { key: "all", label: "Todas" },
  { key: "published", label: "Publicadas" },
  { key: "pending", label: "Pendientes" },
];

function Stars({ rating }) {
  return (
    <span className="dash-stars" aria-label={`${rating} de 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={14}
          fill={index < rating ? "currentColor" : "none"}
        />
      ))}
    </span>
  );
}

function Experiences() {
  const { business, feedback, toggleFeedbackPublished, deleteFeedback } =
    useDashboardData();
  const [filter, setFilter] = useState("all");

  const businessFeedback = useMemo(
    () =>
      feedback
        .filter((item) => item.businessId === business.id)
        .sort((a, b) => b.createdAt - a.createdAt),
    [feedback, business.id]
  );

  const filtered = businessFeedback.filter((item) => {
    if (filter === "published") return item.published;
    if (filter === "pending") return !item.published;
    return true;
  });

  const published = businessFeedback.filter((item) => item.published).length;
  const average = averageRating(businessFeedback);

  return (
    <div className="dash-page">
      <header className="dash-page__header">
        <div>
          <span className="dash-page__eyebrow">EXPERIENCIAS</span>
          <h1>Experiencias de clientes</h1>
          <p>
            Publicá los comentarios que quieras mostrar en tu página pública.
          </p>
        </div>

        <div className="dash-page__actions">
          <span className="dash-rating-pill">
            <Star size={14} fill="currentColor" />
            {average ? average.toFixed(1) : "—"} / 5
          </span>
        </div>
      </header>

      <section className="dash-kpis dash-kpis--triple">
        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--amber">
              <Star size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Puntuación promedio</span>
          <strong>{average ? average.toFixed(1) : "—"}</strong>
          <small>Sobre {businessFeedback.length} experiencias</small>
        </article>

        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--green">
              <MessageSquare size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Publicadas</span>
          <strong>{published}</strong>
          <small>Visibles en la página</small>
        </article>

        <article className="dash-kpi">
          <div className="dash-kpi__top">
            <span className="dash-kpi__icon dash-kpi__icon--blue">
              <MessageSquare size={18} />
            </span>
          </div>
          <span className="dash-kpi__label">Pendientes</span>
          <strong>{businessFeedback.length - published}</strong>
          <small>Esperando moderación</small>
        </article>
      </section>

      <div className="dash-filters">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            className={filter === item.key ? "is-active" : ""}
            onClick={() => setFilter(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="dash-card">
          <p className="dash-empty">
            <MessageSquare size={18} /> Todavía no hay experiencias con este
            filtro.
          </p>
        </div>
      ) : (
        <div className="dash-experiences">
          {filtered.map((item) => (
            <article className="dash-experience-card" key={item.id}>
              <header className="dash-experience-card__header">
                <div>
                  <Stars rating={item.rating} />
                  <strong>{item.name || "Cliente anónimo"}</strong>
                  <span>{relativeTime(item.createdAt)}</span>
                </div>

                <button
                  type="button"
                  className={`dash-switch ${item.published ? "is-on" : ""}`}
                  onClick={() => toggleFeedbackPublished(item.id)}
                  aria-pressed={item.published}
                  title={
                    item.published
                      ? "Despublicar de la página"
                      : "Publicar en la página"
                  }
                >
                  <span />
                </button>
              </header>

              {item.message ? (
                <p className="dash-experience-card__message">{item.message}</p>
              ) : (
                <p className="dash-experience-card__message is-empty">
                  Sin comentario.
                </p>
              )}

              <footer className="dash-experience-card__footer">
                <span
                  className={`dash-public-state ${
                    item.published ? "is-on" : ""
                  }`}
                >
                  {item.published ? "Publicada" : "Pendiente"}
                </span>
                <button
                  type="button"
                  className="dash-icon-btn is-danger"
                  onClick={() => {
                    if (window.confirm("¿Eliminar esta experiencia?")) {
                      deleteFeedback(item.id);
                    }
                  }}
                  title="Eliminar experiencia"
                >
                  <Trash2 size={15} />
                </button>
              </footer>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Experiences;
