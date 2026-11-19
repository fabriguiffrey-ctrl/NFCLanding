import { useState } from "react";
import {
  Check,
  Clock,
  GraduationCap,
  AtSign,
  MapPin,
  MessageCircle,
  MessageSquare,
  Plus,
  Save,
  ShoppingBag,
  Trash2,
  Sparkles,
  Store,
  Truck,
  UtensilsCrossed,
} from "lucide-react";

import { useDashboardData } from "../../store/useDashboardData";

const FIELDS = [
  { key: "name", label: "Nombre del negocio", placeholder: "Café Central" },
  { key: "category", label: "Categoría", placeholder: "Cafetería" },
  { key: "tagline", label: "Frase principal", placeholder: "Tu mejor café..." },
  { key: "logoEmoji", label: "Ícono", placeholder: "☕" },
  { key: "phone", label: "Teléfono", placeholder: "+54 9 11 ..." },
  { key: "whatsapp", label: "WhatsApp (solo números)", placeholder: "54911..." },
  { key: "instagram", label: "Instagram (usuario)", placeholder: "cafecentral" },
  { key: "hours", label: "Horarios", placeholder: "Lun a Dom · 8 a 20 h" },
  {
    key: "address",
    label: "Dirección",
    placeholder: "Av. Corrientes 1234, CABA",
  },
  { key: "brandColor", label: "Color de marca", type: "color" },
];

function normalizeForm(business) {
  let modes = business.fulfillmentModes;
  if (typeof modes === "string") {
    try {
      modes = JSON.parse(modes);
    } catch {
      modes = ["pickup"];
    }
  }
  return {
    ...business,
    fulfillmentModes: Array.isArray(modes) && modes.length > 0 ? modes : ["pickup"],
  };
}

function Content() {
  const {
    business,
    revision = 0,
    updateBusiness,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    addPromo,
    updatePromo,
    deletePromo,
  } = useDashboardData();
  const [form, setForm] = useState(() => normalizeForm(business));
  const [menuDraft, setMenuDraft] = useState(business.menu || []);
  const [promoDraft, setPromoDraft] = useState(business.promos || []);
  const [syncedRevision, setSyncedRevision] = useState(revision);
  const [syncedSlug, setSyncedSlug] = useState(business.slug);
  const [saved, setSaved] = useState(false);
  const isAcademia = business.theme === "academia";
  const MenuIcon = isAcademia ? GraduationCap : UtensilsCrossed;

  if (business.slug !== syncedSlug) {
    setSyncedSlug(business.slug);
    setForm(normalizeForm(business));
    setMenuDraft(business.menu || []);
    setPromoDraft(business.promos || []);
  }

  if (revision !== syncedRevision) {
    setSyncedRevision(revision);
    setForm(normalizeForm(business));
    setMenuDraft(business.menu || []);
    setPromoDraft(business.promos || []);
  }

  const handleSave = (event) => {
    event.preventDefault();
    updateBusiness(form);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  const toggleMode = (mode) => {
    const current = form.fulfillmentModes || [];
    const next = current.includes(mode)
      ? current.filter((item) => item !== mode)
      : [...current, mode];
    if (next.length === 0) return;
    setForm({ ...form, fulfillmentModes: next });
  };

  return (
    <div className="dash-page">
      <header className="dash-page__header">
        <div>
          <span className="dash-page__eyebrow">CONTENIDO</span>
          <h1>Página pública</h1>
          <p>Editá la información que ven tus clientes al acercar el celular.</p>
        </div>

        <div className="dash-page__actions">
          <a
            href={`/b/${business.slug}`}
            target="_blank"
            rel="noreferrer"
            className="dash-btn dash-btn--ghost"
          >
            <Sparkles size={16} />
            Ver página
          </a>
        </div>
      </header>

      <div className="dash-content-layout">
        <form className="dash-card dash-content-form" onSubmit={handleSave}>
          <div className="dash-card__header">
            <div>
              <span>Información</span>
              <strong>Datos del negocio</strong>
            </div>
            {saved && (
              <span className="dash-saved">
                <Check size={14} />
                Guardado
              </span>
            )}
          </div>

          <div className="dash-field-grid">
            {FIELDS.map((field) => (
              <label
                key={field.key}
                className={field.key === "tagline" ? "is-wide" : ""}
              >
                <span>{field.label}</span>
                <input
                  type={field.type || "text"}
                  value={form[field.key] || ""}
                  placeholder={field.placeholder}
                  onChange={(event) =>
                    setForm({ ...form, [field.key]: event.target.value })
                  }
                />
              </label>
            ))}

            <label className="is-wide">
              <span>Descripción</span>
              <textarea
                rows={3}
                value={form.description || ""}
                onChange={(event) =>
                  setForm({ ...form, description: event.target.value })
                }
              />
            </label>

            <label className="is-wide">
              <span>Link de reseñas de Google</span>
              <input
                value={form.reviewUrl || ""}
                onChange={(event) =>
                  setForm({ ...form, reviewUrl: event.target.value })
                }
              />
            </label>
          </div>

          <div className="dash-content-form__footer">
            <span>Los cambios se guardan en tu negocio.</span>
            <button type="submit" className="dash-btn dash-btn--primary">
              <Save size={16} />
              Guardar cambios
            </button>
          </div>
        </form>

        <div className="dash-content-side">
          <section className="dash-card">
            <div className="dash-card__header">
              <div>
                <span>{isAcademia ? "Cursos" : "Menú"}</span>
                <strong>
                  {isAcademia ? "Catálogo y precios" : "Productos y precios"}
                </strong>
              </div>
              <button
                type="button"
                className="dash-btn dash-btn--ghost"
                onClick={() => addMenuItem({ name: isAcademia ? "Nuevo curso" : "Nuevo producto" })}
              >
                <Plus size={14} />
                Agregar
              </button>
            </div>

            <div className="dash-editor-list">
              {menuDraft.map((item, index) => (
                <article className="dash-editor-item" key={item.id}>
                  <span className="dash-editor-item__icon">
                    <MenuIcon size={16} />
                  </span>

                  <div className="dash-editor-item__fields">
                    <input
                      value={item.name}
                      onChange={(event) =>
                        setMenuDraft((current) =>
                          current.map((entry, i) =>
                            i === index ? { ...entry, name: event.target.value } : entry
                          )
                        )
                      }
                      placeholder={isAcademia ? "Curso" : "Producto"}
                    />
                    <input
                      value={item.description}
                      onChange={(event) =>
                        setMenuDraft((current) =>
                          current.map((entry, i) =>
                            i === index
                              ? { ...entry, description: event.target.value }
                              : entry
                          )
                        )
                      }
                      placeholder="Descripción"
                    />
                  </div>

                  <input
                    className="dash-editor-item__price"
                    value={item.price}
                    onChange={(event) =>
                      setMenuDraft((current) =>
                        current.map((entry, i) =>
                          i === index ? { ...entry, price: event.target.value } : entry
                        )
                      )
                    }
                    placeholder="$0"
                  />

                  <button
                    type="button"
                    className="dash-icon-btn"
                    onClick={() => updateMenuItem(item.id, item)}
                    aria-label="Guardar producto"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    type="button"
                    className="dash-icon-btn is-danger"
                    onClick={() => deleteMenuItem(item.id)}
                    aria-label="Eliminar producto"
                  >
                    <Trash2 size={14} />
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className="dash-card">
            <div className="dash-card__header">
              <div>
                <span>Promociones</span>
                <strong>Beneficios activos</strong>
              </div>
              <button
                type="button"
                className="dash-btn dash-btn--ghost"
                onClick={() => addPromo({ title: "Nueva promoción" })}
              >
                <Plus size={14} />
                Agregar
              </button>
            </div>

            <div className="dash-editor-list">
              {promoDraft.map((promo, index) => (
                <article className="dash-editor-item" key={promo.id}>
                  <span className="dash-editor-item__icon">
                    <Sparkles size={16} />
                  </span>

                  <div className="dash-editor-item__fields">
                    <input
                      value={promo.title}
                      onChange={(event) =>
                        setPromoDraft((current) =>
                          current.map((entry, i) =>
                            i === index ? { ...entry, title: event.target.value } : entry
                          )
                        )
                      }
                      placeholder="Título"
                    />
                    <input
                      value={promo.detail}
                      onChange={(event) =>
                        setPromoDraft((current) =>
                          current.map((entry, i) =>
                            i === index ? { ...entry, detail: event.target.value } : entry
                          )
                        )
                      }
                      placeholder="Detalle"
                    />
                  </div>

                  <button
                    type="button"
                    className="dash-icon-btn"
                    onClick={() => updatePromo(promo.id, promo)}
                    aria-label="Guardar promoción"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    type="button"
                    className="dash-icon-btn is-danger"
                    onClick={() => deletePromo(promo.id)}
                    aria-label="Eliminar promoción"
                  >
                    <Trash2 size={14} />
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className="dash-card">
            <div className="dash-card__header">
              <div>
                <span>Venta y pedidos</span>
                <strong>Configuración de la página</strong>
              </div>
              <span className="dash-saved">Se guarda con "Guardar cambios"</span>
            </div>

            <div className="dash-toggle-list">
              <div className="dash-toggle-row">
                <div>
                  <strong>
                    <ShoppingBag size={15} />
                    Habilitar compra y carrito
                  </strong>
                  <span>
                    Los clientes pueden armar pedidos desde el catálogo.
                  </span>
                </div>
                <button
                  type="button"
                  className={`dash-switch ${
                    form.commerceEnabled ? "is-on" : ""
                  }`}
                  onClick={() =>
                    setForm({ ...form, commerceEnabled: !form.commerceEnabled })
                  }
                  aria-pressed={Boolean(form.commerceEnabled)}
                >
                  <span />
                </button>
              </div>

              <div className="dash-toggle-row">
                <div>
                  <strong>
                    <MessageSquare size={15} />
                    Habilitar experiencias
                  </strong>
                  <span>Mostrar el formulario de opinión en la página.</span>
                </div>
                <button
                  type="button"
                  className={`dash-switch ${
                    form.feedbackEnabled ? "is-on" : ""
                  }`}
                  onClick={() =>
                    setForm({ ...form, feedbackEnabled: !form.feedbackEnabled })
                  }
                  aria-pressed={Boolean(form.feedbackEnabled)}
                >
                  <span />
                </button>
              </div>
            </div>

            <div className="dash-field-grid dash-commerce-fields">
              <label className="is-wide">
                <span>Modos de entrega</span>
                <div className="dash-chips">
                  <button
                    type="button"
                    className={`dash-chip ${
                      (form.fulfillmentModes || []).includes("pickup")
                        ? "is-active"
                        : ""
                    }`}
                    onClick={() => toggleMode("pickup")}
                  >
                    <Store size={14} />
                    Mostrador
                  </button>
                  <button
                    type="button"
                    className={`dash-chip ${
                      (form.fulfillmentModes || []).includes("delivery")
                        ? "is-active"
                        : ""
                    }`}
                    onClick={() => toggleMode("delivery")}
                  >
                    <Truck size={14} />
                    Delivery
                  </button>
                </div>
              </label>

              <label className="is-wide">
                <span>Título del formulario de experiencia</span>
                <input
                  value={form.feedbackTitle || ""}
                  placeholder="Contanos tu experiencia en..."
                  onChange={(event) =>
                    setForm({ ...form, feedbackTitle: event.target.value })
                  }
                />
              </label>
            </div>
          </section>

          <section className="dash-card dash-content-meta">
            <div className="dash-card__header">
              <div>
                <span>Vista rápida</span>
                <strong>Accesos de la página</strong>
              </div>
            </div>

            <div className="dash-meta-list">
              <span>
                <MessageCircle size={15} />
                WhatsApp · {business.whatsapp}
              </span>
              <span>
                <AtSign size={15} />
                Instagram · @{business.instagram}
              </span>
              <span>
                <MapPin size={15} />
                {business.address}
              </span>
              <span>
                <Clock size={15} />
                {business.hours}
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Content;
