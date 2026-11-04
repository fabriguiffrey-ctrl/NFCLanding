import { useState } from "react";
import {
  Check,
  Clock,
  AtSign,
  MapPin,
  MessageCircle,
  Plus,
  Save,
  Sparkles,
  Trash2,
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
  const [saved, setSaved] = useState(false);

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
                <span>Menú</span>
                <strong>Productos y precios</strong>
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
                    <UtensilsCrossed size={16} />
                  </span>

                  <div className="dash-editor-item__fields">
                    <input
                      value={item.name}
                      onChange={(event) =>
                        updateMenuItem(item.id, { name: event.target.value })
                      }
                      placeholder="Producto"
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
