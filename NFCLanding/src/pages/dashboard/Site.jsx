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
  Trash2,
  Upload,
} from "lucide-react";

import { api } from "../../lib/api";
import { useDashboardData } from "../../store/useDashboardData";
import {
  SITE_TEMPLATES,
  STYLE_FONT_OPTIONS,
  STYLE_PRESETS,
  styleForTemplate,
} from "../../data/templates";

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
      {
        key: "ctaLabel",
        label: "Texto del botón del catálogo",
        placeholder: "Ej. Inscribirse a este curso",
      },
      {
        key: "ctaUrl",
        label: "Link del botón (opcional)",
        placeholder: "Vacío = WhatsApp del negocio",
      },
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
  const [uploadingField, setUploadingField] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [usage, setUsage] = useState(
    business.imageUsage || {
      used: (business.media || []).length,
      base: 5,
      extra: business.extraImageSlots || 0,
      limit: 5 + (business.extraImageSlots || 0),
    }
  );
  const [media, setMedia] = useState(business.media || []);
  const [slotRequest, setSlotRequest] = useState("");
  const [slotMessage, setSlotMessage] = useState("");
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
  const style = draft.style || styleForTemplate(draft.template);
  const limitReached = usage.used >= usage.limit;

  const markSaved = () => {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  const handleImageUpload = async (field, file) => {
    if (!file) return;

    if (limitReached) {
      setUploadError(
        `Llegaste al límite de ${usage.limit} imágenes. Podés ampliarlo con costo.`
      );
      return;
    }

    if (!file.type.startsWith("image/")) {
      setUploadError("El archivo tiene que ser una imagen.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setUploadError("La imagen supera el límite de 4 MB.");
      return;
    }

    setUploadError("");
    setUploadingField(field || "library");

    try {
      const { imageUsage, ...item } = await api.uploadImage(
        business.id,
        file
      );
      if (field) updateSiteBrand({ [field]: item.url });
      setMedia((current) => [item, ...current]);
      if (imageUsage) setUsage(imageUsage);
      markSaved();
    } catch (error) {
      setUploadError(error.message || "No se pudo subir la imagen.");
    } finally {
      setUploadingField("");
    }
  };

  const handleDeleteMedia = async (item) => {
    const inUse = [
      draft.logoUrl,
      draft.heroImage,
      business.site?.logoUrl,
      business.site?.heroImage,
    ].includes(item.url);

    if (inUse) {
      setUploadError(
        "No podés eliminar una imagen en uso. Cambiala o quitá la URL primero."
      );
      return;
    }

    if (!window.confirm("¿Eliminar esta imagen del negocio?")) return;

    setUploadError("");

    try {
      const { imageUsage } = await api.deleteMedia(item.id);
      setMedia((current) => current.filter((entry) => entry.id !== item.id));
      if (imageUsage) setUsage(imageUsage);
    } catch (error) {
      setUploadError(error.message || "No se pudo eliminar la imagen.");
    }
  };

  const handleRequestSlots = async () => {
    setSlotRequest("sending");
    setSlotMessage("");

    try {
      const result = await api.requestImageSlots(business.id);
      if (result?.imageUsage) setUsage(result.imageUsage);
      setSlotRequest("sent");
      setSlotMessage(
        "Solicitud enviada. Te contactamos para coordinar el costo de las imágenes adicionales."
      );
    } catch (error) {
      setSlotRequest("error");
      setSlotMessage(
        error.message || "No se pudo enviar la solicitud de ampliación."
      );
    }
  };

  const handleStylePreset = (presetId) => {
    const preset = STYLE_PRESETS[presetId];
    if (!preset) return;
    updateSiteBrand({
      style: {
        preset: preset.id,
        fontDisplay: preset.fontDisplay,
        fontBody: preset.fontBody,
        radius: preset.radius,
        spacing: preset.spacing,
        surface: preset.surface,
        canvas: preset.canvas,
        shadow: preset.shadow,
      },
    });
    markSaved();
  };

  const handleStyleChange = (key, value) => {
    updateSiteBrand({ style: { ...style, [key]: value } });
    markSaved();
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

              <div className="dash-field">
                <span>Logo</span>
                <div className="dash-upload">
                  <div className="dash-upload__preview dash-upload__preview--logo">
                    {draft.logoUrl ? (
                      <img src={draft.logoUrl} alt="Logo del sitio" />
                    ) : (
                      business.logoEmoji || "🏪"
                    )}
                  </div>

                  <div className="dash-upload__body">
                    <input
                      value={draft.logoUrl || ""}
                      placeholder="https://... o subí una imagen"
                      onChange={(event) => {
                        updateSiteBrand({ logoUrl: event.target.value });
                        markSaved();
                      }}
                    />

                    <label
                      className={`dash-upload__button ${
                        limitReached ? "is-disabled" : ""
                      }`}
                    >
                      <Upload size={14} />
                      {uploadingField === "logoUrl" ? "Subiendo…" : "Subir imagen"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        hidden
                        disabled={limitReached}
                        onChange={(event) => {
                          handleImageUpload("logoUrl", event.target.files?.[0]);
                          event.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="dash-field is-wide">
                <span>Imagen de portada (opcional)</span>
                <div className="dash-upload">
                  <div className="dash-upload__preview dash-upload__preview--hero">
                    {draft.heroImage ? (
                      <img src={draft.heroImage} alt="Portada del sitio" />
                    ) : (
                      <span>Sin portada</span>
                    )}
                  </div>

                  <div className="dash-upload__body">
                    <input
                      value={draft.heroImage || ""}
                      placeholder="https://... o subí una imagen"
                      onChange={(event) => {
                        updateSiteBrand({ heroImage: event.target.value });
                        markSaved();
                      }}
                    />

                    <label
                      className={`dash-upload__button ${
                        limitReached ? "is-disabled" : ""
                      }`}
                    >
                      <Upload size={14} />
                      {uploadingField === "heroImage"
                        ? "Subiendo…"
                        : "Subir imagen"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        hidden
                        disabled={limitReached}
                        onChange={(event) => {
                          handleImageUpload("heroImage", event.target.files?.[0]);
                          event.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {uploadError && (
                <p className="dash-upload__error" role="alert">
                  {uploadError}
                </p>
              )}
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

          <section className="dash-card dash-media-card">
            <div className="dash-card__header">
              <div>
                <span>Archivos</span>
                <strong>Biblioteca de imágenes</strong>
              </div>
              <span
                className={`dash-media__count ${
                  limitReached ? "is-full" : ""
                }`}
              >
                {usage.used}/{usage.limit}
              </span>
            </div>

            <p className="dash-media__hint">
              Todos los planes incluyen {usage.base} imágenes. Si necesitás más,
              podés solicitar una ampliación con costo.
              {usage.extra > 0
                ? ` Ampliación activa: +${usage.extra} imágenes.`
                : ""}
            </p>

            <div className="dash-media__actions">
              <label
                className={`dash-upload__button ${
                  limitReached ? "is-disabled" : ""
                }`}
              >
                <Upload size={14} />
                {uploadingField === "library"
                  ? "Subiendo…"
                  : "Subir a la biblioteca"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  hidden
                  disabled={limitReached}
                  onChange={(event) => {
                    handleImageUpload("", event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
            </div>

            {media.length > 0 ? (
              <div className="dash-media__grid">
                {media.map((item) => (
                  <figure className="dash-media__item" key={item.id}>
                    <img src={item.url} alt={item.fileName} loading="lazy" />
                    <figcaption>
                      <span>{Math.max(1, Math.round(item.size / 1024))} KB</span>
                      <button
                        type="button"
                        className="dash-media__delete"
                        onClick={() => handleDeleteMedia(item)}
                        aria-label="Eliminar imagen"
                      >
                        <Trash2 size={14} />
                      </button>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <p className="dash-media__empty">
                Todavía no subiste imágenes. Usá los botones “Subir imagen” del
                logo o la portada, o subí una a la biblioteca.
              </p>
            )}

            {limitReached && (
              <div className="dash-media__limit">
                <span>Llegaste al límite de {usage.limit} imágenes.</span>
                <button
                  type="button"
                  className="dash-btn dash-btn--primary"
                  disabled={slotRequest === "sending"}
                  onClick={handleRequestSlots}
                >
                  {slotRequest === "sending"
                    ? "Enviando…"
                    : "Solicitar ampliación (con costo)"}
                </button>
              </div>
            )}

            {slotMessage && (
              <p
                className={`dash-media__message ${
                  slotRequest === "error" ? "is-error" : ""
                }`}
                role="status"
              >
                {slotMessage}
              </p>
            )}
          </section>

          <section className="dash-card">
            <div className="dash-card__header">
              <div>
                <span>Estilo</span>
                <strong>Paleta y tipografía</strong>
              </div>
            </div>

            <div className="dash-template-grid">
              {Object.values(STYLE_PRESETS).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`dash-template ${
                    style.preset === preset.id ? "is-active" : ""
                  }`}
                  onClick={() => handleStylePreset(preset.id)}
                >
                  <Sparkles size={18} />
                  <strong>{preset.label}</strong>
                </button>
              ))}
            </div>

            <div className="dash-field-grid dash-site-identity">
              <label>
                <span>Tipografía de títulos</span>
                <select
                  value={style.fontDisplay}
                  onChange={(event) =>
                    handleStyleChange("fontDisplay", event.target.value)
                  }
                >
                  {STYLE_FONT_OPTIONS.map((font) => (
                    <option key={font.id} value={font.id}>
                      {font.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Tipografía de texto</span>
                <select
                  value={style.fontBody}
                  onChange={(event) =>
                    handleStyleChange("fontBody", event.target.value)
                  }
                >
                  {STYLE_FONT_OPTIONS.map((font) => (
                    <option key={font.id} value={font.id}>
                      {font.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Radio de esquinas (px)</span>
                <input
                  type="number"
                  min="0"
                  max="48"
                  value={style.radius}
                  onChange={(event) =>
                    handleStyleChange("radius", Number(event.target.value))
                  }
                />
              </label>

              <label>
                <span>Espaciado</span>
                <input
                  type="number"
                  min="0.7"
                  max="1.4"
                  step="0.05"
                  value={style.spacing}
                  onChange={(event) =>
                    handleStyleChange("spacing", Number(event.target.value))
                  }
                />
              </label>

              <label>
                <span>Fondo de tarjetas</span>
                <input
                  type="color"
                  value={style.surface}
                  onChange={(event) =>
                    handleStyleChange("surface", event.target.value)
                  }
                />
              </label>

              <label>
                <span>Fondo de la página</span>
                <input
                  type="color"
                  value={style.canvas}
                  onChange={(event) =>
                    handleStyleChange("canvas", event.target.value)
                  }
                />
              </label>

              <label className="is-wide">
                <span>Sombra</span>
                <select
                  value={style.shadow}
                  onChange={(event) =>
                    handleStyleChange("shadow", event.target.value)
                  }
                >
                  <option value="cafe">Cálida</option>
                  <option value="academia">Académica</option>
                  <option value="flat">Sin sombra</option>
                  <option value="deep">Profunda</option>
                </select>
              </label>
            </div>

            <p className="dash-hint">
              Los estilos se guardan como borrador; publicá el sitio para verlos
              en la web del cliente.
            </p>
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
                <span>Puntos detoque/QR</span>
                <strong>Botones por punto</strong>
              </div>
            </div>

            {points.length === 0 ? (
              <p className="dash-hint">
                Todavía no hay puntos. Creá uno en "Puntos detoque".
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
                        {point.name} · {point.type === "TOQUE" ? "detoque" : point.type}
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
