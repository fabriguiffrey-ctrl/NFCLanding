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
  Sparkles,
  Store,
  Trash2,
  Truck,
  UtensilsCrossed,
} from "lucide-react";

import { useApp } from "../../store/useApp";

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
  } = useApp();
  const [form, setForm] = useState(business);
  const [syncedRevision, setSyncedRevision] = useState(revision);
  const [syncedSlug, setSyncedSlug] = useState(business.slug);
  const [saved, setSaved] = useState(false);
  const isAcademia = business.theme === "academia";
  const MenuIcon = isAcademia ? GraduationCap : UtensilsCrossed;

  if (business.slug !== syncedSlug) {
    setSyncedSlug(business.slug);
    setForm(business);
  }

  if (revision !== syncedRevision) {
    setSyncedRevision(revision);
    setForm(business);
  }

  const handleSave = (event) => {
    event.preventDefault();
    updateBusiness(form);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  const toggleFulfillment = (mode) => {
    setForm((current) => {
      const modes = current.fulfillmentModes || [];
      const next = modes.includes(mode)
        ? modes.filter((item) => item !== mode)
        : [...modes, mode];
      return {
        ...current,
        fulfillmentModes: next.length > 0 ? next : [mode],
      };
    });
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
            <span>Los cambios se guardan solo en este navegador (demo).</span>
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
                className="dash-btn dash-btn--small"
                onClick={() => addMenuItem({})}
              >
                <Plus size={14} />
                Agregar
              </button>
            </div>

            <div className="dash-editor-list">
              {business.menu.map((item) => (
                <article className="dash-editor-item" key={item.id}>
                  <span className="dash-editor-item__icon">
                    <MenuIcon size={16} />
                  </span>

                  <div className="dash-editor-item__fields">
                    <input
                      value={item.name}
                      onChange={(event) =>
                        updateMenuItem(item.id, { name: event.target.value })
                      }
                      placeholder={isAcademia ? "Curso" : "Producto"}
                    />
                    <input
                      value={item.description}
                      onChange={(event) =>
                        updateMenuItem(item.id, {
                          description: event.target.value,
                        })
                      }
                      placeholder="Descripción"
                    />
                  </div>

                  <input
                    className="dash-editor-item__price"
                    value={item.price}
                    onChange={(event) =>
                      updateMenuItem(item.id, { price: event.target.value })
                    }
                    placeholder="$0"
                  />

                  <button
                    type="button"
                    className="dash-icon-btn is-danger"
                    onClick={() => deleteMenuItem(item.id)}
                    title="Eliminar producto"
                  >
                    <Trash2 size={15} />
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
                className="dash-btn dash-btn--small"
                onClick={() => addPromo({})}
              >
                <Plus size={14} />
                Agregar
              </button>
            </div>

            <div className="dash-editor-list">
              {business.promos.map((promo) => (
                <article className="dash-editor-item" key={promo.id}>
                  <span className="dash-editor-item__icon">
                    <Sparkles size={16} />
                  </span>

                  <div className="dash-editor-item__fields">
                    <input
                      value={promo.title}
                      onChange={(event) =>
                        updatePromo(promo.id, { title: event.target.value })
                      }
                      placeholder="Título"
                    />
                    <input
                      value={promo.detail}
                      onChange={(event) =>
                        updatePromo(promo.id, { detail: event.target.value })
                      }
                      placeholder="Detalle"
                    />
                  </div>

                  <button
                    type="button"
                    className="dash-icon-btn is-danger"
                    onClick={() => deletePromo(promo.id)}
                    title="Eliminar promoción"
                  >
                    <Trash2 size={15} />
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
                    setForm({
                      ...form,
                      commerceEnabled: !form.commerceEnabled,
                    })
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
                    setForm({
                      ...form,
                      feedbackEnabled: !form.feedbackEnabled,
                    })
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
                    onClick={() => toggleFulfillment("pickup")}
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
                    onClick={() => toggleFulfillment("delivery")}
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
