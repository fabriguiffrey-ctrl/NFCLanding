import { useState } from "react";
import {
  Check,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  History,
  LayoutTemplate,
  MapPin,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { useDashboardData } from "../../store/useDashboardData";
import { SITE_TEMPLATES } from "../../data/templates";

const SECTION_FIELDS = [
  {
    key: "hero",
    label: "Portada",
    fields: [
      { key: "title", label: "Título", placeholder: "Nombre del negocio" },
      {
        key: "subtitle",
        label: "Subtítulo",
        placeholder: "Frase principal",
      },
    ],
  },
  {
    key: "actions",
    label: "Accesos rápidos",
    fields: [{ key: "title", label: "Título de la sección" }],
  },
  {
    key: "catalog",
    label: "Catálogo",
    fields: [
      { key: "title", label: "Título", placeholder: "Menú" },
      { key: "hint", label: "Subtítulo", placeholder: "Productos y precios" },
    ],
  },
  {
    key: "promos",
    label: "Promociones",
    fields: [{ key: "title", label: "Título", placeholder: "Promos de hoy" }],
  },
  {
    key: "testimonials",
    label: "Experiencias",
    fields: [{ key: "title", label: "Título" }],
  },
  {
    key: "location",
    label: "Ubicación",
    fields: [{ key: "title", label: "Título" }],
  },
  {
    key: "cta",
    label: "Llamado a la acción",
    fields: [
      { key: "title", label: "Título" },
      { key: "text", label: "Texto" },
      { key: "buttonLabel", label: "Texto del botón" },
      { key: "buttonHref", label: "Link del botón (opcional)" },
    ],
  },
  {
    key: "footer",
    label: "Pie de página",
    fields: [{ key: "text", label: "Texto" }],
  },
];

const STATUS_LABEL = {
  draft: "Borrador con cambios",
  pending: "Pendiente de aprobación",
  published: "Publicado",
};

function formatDate(value) {
  try {
    return new Intl.DateTimeFormat("es-AR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

function Site() {
  const {
    business,
    points,
    updateBusiness,
    updateSiteSection,
    updateSiteAction,
    updateSiteBrand,
    setSiteTemplate,
    submitSiteForReview,
    publishSite,
    revertSiteVersion,
    resetSiteDraft,
    updatePointOverride,
  } = useDashboardData();

  const [saved, setSaved] = useState(false);
  const [publishNote, setPublishNote] = useState("");
  const [overridePointId, setOverridePointId] = useState(
    () => points[0]?.id || ""
  );
  const [overrideEdits, setOverrideEdits] = useState({});

  const draft = business.siteDraft || business.site;
  const sections = draft.sections;
  const publishStatus = business.publishStatus || "published";
  const brandLocked = business.plan === "START";
  const selectedPointId = points.some((point) => point.id === overridePointId)
    ? overridePointId
    : points[0]?.id || "";
  const overridePoint = points.find((point) => point.id === selectedPointId);
  const overrides = overridePoint?.overrides?.actions || {};

  const markSaved = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  const handleSectionChange = (sectionKey, field, value) => {
    updateSiteSection(sectionKey, { [field]: value });
    markSaved();
  };

  const handleActionChange = (actionType, field, value) => {
    updateSiteAction(actionType, { [field]: value });
    markSaved();
  };

  const handlePublish = () => {
    publishSite(publishNote);
    setPublishNote("");
  };

  return (
    <div className="dash-page">
      <header className="dash-page__header">
        <div>
          <span className="dash-page__eyebrow">SITIO WEB</span>
          <h1>Editor del sitio</h1>
          <p>
            Elegí la plantilla y administrá las secciones que ven tus clientes.
          </p>
        </div>

        <div className="dash-page__actions">
          <span className={`dash-status dash-status--${publishStatus}`}>
            {STATUS_LABEL[publishStatus] || publishStatus}
          </span>
          <a
            href={`/b/${business.slug}`}
            target="_blank"
            rel="noreferrer"
            className="dash-btn dash-btn--ghost"
          >
            <Eye size={16} />
            Ver publicado
          </a>
        </div>
      </header>

      <div className="dash-site-layout">
        <div className="dash-site-main">
          <section className="dash-card">
            <div className="dash-card__header">
              <div>
                <span>Diseño</span>
                <strong>Plantilla del sitio</strong>
              </div>
              {saved && (
                <span className="dash-saved">
                  <Check size={14} />
                  Guardado
                </span>
              )}
            </div>

            <div className="dash-template-grid">
              {SITE_TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  className={`dash-template ${
                    draft.template === template.id ? "is-active" : ""
                  }`}
                  onClick={() => {
                    setSiteTemplate(template.id);
                    markSaved();
                  }}
                >
                  <LayoutTemplate size={18} />
                  <strong>{template.name}</strong>
                  <span>{template.description}</span>
                </button>
              ))}
            </div>

            <div className="dash-field-grid dash-site-identity">
              <label>
                <span>Color de marca</span>
                <input
                  type="color"
                  value={business.brandColor || "#b4552d"}
                  onChange={(event) =>
                    updateBusiness({ brandColor: event.target.value })
                  }
                />
              </label>

              <label>
                <span>Logo (URL de imagen)</span>
                <input
                  value={draft.logoUrl || ""}
                  placeholder="https://..."
                  onChange={(event) => {
                    updateSiteBrand({ logoUrl: event.target.value });
                    markSaved();
                  }}
                />
              </label>

              <label className="is-wide">
                <span>Imagen de portada (URL, opcional)</span>
                <input
                  value={draft.heroImage || ""}
                  placeholder="https://..."
                  onChange={(event) => {
                    updateSiteBrand({ heroImage: event.target.value });
                    markSaved();
                  }}
                />
              </label>
            </div>

            <div className="dash-toggle-list">
              <div className="dash-toggle-row">
                <div>
                  <strong>
                    <Sparkles size={15} />
                    Ocultar la marca detoque
                  </strong>
                  <span>
                    {brandLocked
                      ? "Disponible en los planes PRO y BUSINESS."
                      : "Quitá el pie de página con la marca de detoque."}
                  </span>
                </div>
                <button
                  type="button"
                  className={`dash-switch ${
                    draft.hideBrand ? "is-on" : ""
                  }`}
                  disabled={brandLocked}
                  onClick={() => {
                    updateSiteBrand({ hideBrand: !draft.hideBrand });
                    markSaved();
                  }}
                  aria-pressed={Boolean(draft.hideBrand)}
                >
                  <span />
                </button>
              </div>
            </div>
          </section>

          {SECTION_FIELDS.map((section) => {
            const config = sections[section.key] || {};
            return (
              <section className="dash-card" key={section.key}>
                <div className="dash-card__header">
                  <div>
                    <span>Sección</span>
                    <strong>{section.label}</strong>
                  </div>
                  <button
                    type="button"
                    className={`dash-switch ${
                      config.visible !== false ? "is-on" : ""
                    }`}
                    onClick={() => {
                      updateSiteSection(section.key, {
                        visible: config.visible === false,
                      });
                      markSaved();
                    }}
                    aria-pressed={config.visible !== false}
                    title={
                      config.visible === false
                        ? "Mostrar sección"
                        : "Ocultar sección"
                    }
                  >
                    <span />
                  </button>
                </div>

                {config.visible === false ? (
                  <p className="dash-hint">
                    <EyeOff size={14} /> Esta sección está oculta en la web
                    pública.
                  </p>
                ) : (
                  <div className="dash-field-grid">
                    {section.fields.map((field) => (
                      <label
                        key={field.key}
                        className={
                          section.fields.length === 1 ? "is-wide" : ""
                        }
                      >
                        <span>{field.label}</span>
                        <input
                          value={config[field.key] || ""}
                          placeholder={field.placeholder}
                          onChange={(event) =>
                            handleSectionChange(
                              section.key,
                              field.key,
                              event.target.value
                            )
                          }
                        />
                      </label>
                    ))}
                  </div>
                )}
              </section>
            );
          })}

          <section className="dash-card">
            <div className="dash-card__header">
              <div>
                <span>Botones</span>
                <strong>Accesos de la página</strong>
              </div>
            </div>

            <div className="dash-editor-list">
              {draft.actions.map((action) => (
                <article className="dash-editor-item" key={action.type}>
                  <button
                    type="button"
                    className={`dash-switch ${
                      action.visible !== false ? "is-on" : ""
                    }`}
                    onClick={() => {
                      updateSiteAction(action.type, {
                        visible: action.visible === false,
                      });
                      markSaved();
                    }}
                    aria-pressed={action.visible !== false}
                    title={action.visible === false ? "Mostrar" : "Ocultar"}
                  >
                    <span />
                  </button>

                  <div className="dash-editor-item__fields">
                    <input
                      value={action.label || ""}
                      onChange={(event) =>
                        handleActionChange(
                          action.type,
                          "label",
                          event.target.value
                        )
                      }
                      placeholder="Texto del botón"
                    />
                    <input
                      value={action.hint || ""}
                      onChange={(event) =>
                        handleActionChange(
                          action.type,
                          "hint",
                          event.target.value
                        )
                      }
                      placeholder="Texto secundario"
                    />
                  </div>

                  <span className="dash-action-type">{action.type}</span>
                </article>
              ))}
            </div>
          </section>

          <section className="dash-card">
            <div className="dash-card__header">
              <div>
                <span>Puntos NFC/QR</span>
                <strong>Botones por punto</strong>
              </div>
            </div>

            {points.length === 0 ? (
              <p className="dash-hint">
                Todavía no hay puntos. Creá uno en "Puntos NFC".
              </p>
            ) : (
              <>
                <label className="dash-site-select">
                  <span>Punto</span>
                  <select
                    value={selectedPointId}
                    onChange={(event) =>
                      setOverridePointId(event.target.value)
                    }
                  >
                    {points.map((point) => (
                      <option key={point.id} value={point.id}>
                        {point.name} · {point.type}
                      </option>
                    ))}
                  </select>
                </label>

                <p className="dash-hint">
                  Personalizá la visibilidad y el texto de cada botón para el
                  punto elegido. Los cambios se aplican al instante.
                </p>

                <div className="dash-editor-list">
                  {draft.actions.map((action) => {
                    const editKey = `${selectedPointId}:${action.type}`;
                    const override = {
                      ...(overrides[action.type] || {}),
                      ...(overrideEdits[editKey] || {}),
                    };
                    const saveOverride = () => {
                      updatePointOverride(selectedPointId, action.type, {
                        label: override.label || "",
                        hint: override.hint || "",
                        visible: override.visible !== false,
                      });
                      setOverrideEdits((current) => {
                        const next = { ...current };
                        delete next[editKey];
                        return next;
                      });
                    };
                    return (
                      <article
                        className="dash-editor-item"
                        key={`${selectedPointId}-${action.type}`}
                      >
                        <button
                          type="button"
                          className={`dash-switch ${
                            override.visible !== false ? "is-on" : ""
                          }`}
                          onClick={() =>
                            updatePointOverride(selectedPointId, action.type, {
                              visible: override.visible === false,
                            })
                          }
                          aria-pressed={override.visible !== false}
                          title={
                            override.visible === false
                              ? "Mostrar en este punto"
                              : "Ocultar en este punto"
                          }
                        >
                          <span />
                        </button>

                        <div className="dash-editor-item__fields">
                          <input
                            value={override.label || ""}
                            onChange={(event) =>
                              setOverrideEdits((current) => ({
                                ...current,
                                [editKey]: {
                                  ...(current[editKey] || {}),
                                  label: event.target.value,
                                },
                              }))
                            }
                            placeholder={
                              action.label || `Texto de ${action.type}`
                            }
                          />
                          <input
                            value={override.hint || ""}
                            onChange={(event) =>
                              setOverrideEdits((current) => ({
                                ...current,
                                [editKey]: {
                                  ...(current[editKey] || {}),
                                  hint: event.target.value,
                                },
                              }))
                            }
                            placeholder={action.hint || "Texto secundario"}
                          />

                          <button
                            type="button"
                            className="dash-icon-btn"
                            onClick={saveOverride}
                            aria-label="Guardar botón en este punto"
                          >
                            <Check size={14} />
                          </button>
                          <span className="dash-action-type">{action.type}</span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        </div>

        <aside className="dash-site-side">
          <section className="dash-card">
            <div className="dash-card__header">
              <div>
                <span>Publicación</span>
                <strong>Borrador y aprobación</strong>
              </div>
            </div>

            <div className="dash-publish">
              <p className={`dash-publish__status is-${publishStatus}`}>
                {STATUS_LABEL[publishStatus] || publishStatus}
              </p>
              <p className="dash-hint">
                Los cambios se guardan en el borrador. La web pública muestra la
                última versión aprobada por detoque.
              </p>

              <label>
                <span>Nota de la versión (opcional)</span>
                <input
                  value={publishNote}
                  onChange={(event) => setPublishNote(event.target.value)}
                  placeholder="Ej: nueva promo de otoño"
                />
              </label>

              <div className="dash-publish__actions">
                <button
                  type="button"
                  className="dash-btn"
                  onClick={() => {
                    resetSiteDraft();
                    markSaved();
                  }}
                >
                  <RotateCcw size={15} />
                  Descartar cambios
                </button>

                <button
                  type="button"
                  className="dash-btn"
                  onClick={() => submitSiteForReview()}
                  disabled={publishStatus === "pending"}
                >
                  <Send size={15} />
                  Enviar a revisión
                </button>

                <button
                  type="button"
                  className="dash-btn dash-btn--primary"
                  onClick={handlePublish}
                >
                  <ShieldCheck size={15} />
                  Aprobar y publicar
                </button>
              </div>
            </div>
          </section>

          <section className="dash-card">
            <div className="dash-card__header">
              <div>
                <span>Historial</span>
                <strong>Versiones publicadas</strong>
              </div>
              <History size={16} />
            </div>

            {business.siteVersions?.length ? (
              <div className="dash-version-list">
                {business.siteVersions.map((version) => (
                  <article className="dash-version" key={version.id}>
                    <div>
                      <strong>{version.note}</strong>
                      <span>{formatDate(version.ts)}</span>
                    </div>
                    <button
                      type="button"
                      className="dash-btn dash-btn--small"
                      onClick={() => {
                        revertSiteVersion(version.id);
                        markSaved();
                      }}
                    >
                      <RotateCcw size={13} />
                      Restaurar
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <p className="dash-hint">
                Todavía no hay versiones publicadas. Al publicar se guarda un
                snapshot con historial.
              </p>
            )}
          </section>

          <section className="dash-card">
            <div className="dash-card__header">
              <div>
                <span>Resumen</span>
                <strong>Datos del sitio</strong>
              </div>
            </div>

            <div className="dash-meta-list">
              <span>
                <Sparkles size={15} />
                Plan {business.plan}
              </span>
              <span>
                <MapPin size={15} />
                {business.address}
              </span>
              <span>
                <Clock size={15} />
                {business.hours}
              </span>
              <span>
                <ChevronRight size={15} />
                URL corta de tags: /t/:code
              </span>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default Site;
