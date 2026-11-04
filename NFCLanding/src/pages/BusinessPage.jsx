import { useEffect, useRef } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  AtSign,
  LayoutDashboard,
  MapPin,
  MessageCircle,
  Nfc,
  Phone,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";

import { useApp } from "../store/useApp";

function BusinessPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const { business, points, recordEvent } = useApp();
  const pointId = searchParams.get("p");
  const point = points.find((item) => item.id === pointId);
  const viewed = useRef(false);

  useEffect(() => {
    if (viewed.current) return;
    viewed.current = true;
    recordEvent(point?.id || null, "view", { source: point ? "nfc" : "direct" });
  }, [point, recordEvent]);

  if (slug !== business.slug) {
    return (
      <div className="biz-empty">
        <h1>Negocio no encontrado</h1>
        <p>El enlace que abriste no corresponde a ningún negocio del demo.</p>
        <Link to="/" className="biz-empty__link">
          Volver al inicio
        </Link>
      </div>
    );
  }

  const track = (type) => recordEvent(point?.id || null, type);

  const actions = [
    {
      type: "whatsapp",
      label: "WhatsApp",
      hint: "Escribinos",
      icon: MessageCircle,
      href: `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(
        `Hola ${business.name}! Te contacto desde su página NFC.`
      )}`,
      external: true,
    },
    {
      type: "instagram",
      label: "Instagram",
      hint: `@${business.instagram}`,
      icon: AtSign,
      href: `https://instagram.com/${business.instagram}`,
      external: true,
    },
    {
      type: "review",
      label: "Dejar reseña",
      hint: "Google",
      icon: Star,
      href: business.reviewUrl,
      external: true,
    },
    {
      type: "menu",
      label: "Ver menú",
      hint: "Productos y precios",
      icon: UtensilsCrossed,
      href: "#menu",
      external: false,
    },
    {
      type: "location",
      label: "Cómo llegar",
      hint: business.address,
      icon: MapPin,
      href: business.mapUrl,
      external: true,
    },
    {
      type: "call",
      label: "Llamar",
      hint: business.phone,
      icon: Phone,
      href: `tel:${business.phone.replace(/\s+/g, "")}`,
      external: false,
    },
  ];

  const otherPoints = points.filter((item) => item.active && item.id !== point?.id);

  return (
    <div className="biz" style={{ "--brand": business.brandColor }}>
      <div className="biz__shell">
        <div className="biz__toolbar">
          <Link to="/" className="biz__back">
            <ArrowLeft size={16} />
            Volver al sitio
          </Link>
          <span className="biz__demo">
            <Nfc size={14} />
            Demo NFC
          </span>
        </div>

        <div className="biz__layout">
          <div className="biz__phone">
            <header className="biz__hero">
              <div className="biz__hero-glow" />

              <div className="biz__logo">{business.logoEmoji}</div>

              <span className="biz__category">{business.category}</span>
              <h1>{business.name}</h1>
              <p>{business.tagline}</p>

              <div className="biz__meta">
                <span>
                  <Clock size={14} />
                  {business.hours}
                </span>
                <span>
                  <MapPin size={14} />
                  {business.address}
                </span>
              </div>

              {point && (
                <span className="biz__point">
                  <Nfc size={14} />
                  Punto: {point.name}
                </span>
              )}
            </header>

            <section className="biz__actions">
              {actions.map((action) => {
                const Icon = action.icon;
                return (
                  <a
                    key={action.type}
                    className="biz-action"
                    href={action.href}
                    onClick={() => track(action.type)}
                    target={action.external ? "_blank" : undefined}
                    rel={action.external ? "noreferrer" : undefined}
                  >
                    <span className="biz-action__icon">
                      <Icon size={20} />
                    </span>
                    <span className="biz-action__text">
                      <strong>{action.label}</strong>
                      <small>{action.hint}</small>
                    </span>
                    <ChevronRight size={18} />
                  </a>
                );
              })}
            </section>

            {business.promos.length > 0 && (
              <section className="biz__section">
                <div className="biz__section-title">
                  <Sparkles size={18} />
                  <h2>Promos de hoy</h2>
                </div>

                <div className="biz__promos">
                  {business.promos.map((promo) => (
                    <article className="biz-promo" key={promo.id}>
                      <strong>{promo.title}</strong>
                      <span>{promo.detail}</span>
                    </article>
                  ))}
                </div>
              </section>
            )}

            <section className="biz__section" id="menu">
              <div className="biz__section-title">
                <UtensilsCrossed size={18} />
                <h2>Menú</h2>
              </div>

              <div className="biz__menu">
                {business.menu.map((item) => (
                  <article className="biz-menu-item" key={item.id}>
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.description}</span>
                    </div>
                    <b>{item.price}</b>
                  </article>
                ))}
              </div>
            </section>

            <footer className="biz__footer">
              <span>
                Hecho con <strong>NFC.</strong>
              </span>
              <span>{business.description}</span>
            </footer>
          </div>

          <aside className="biz__aside">
            <span className="biz__aside-eyebrow">
              <Nfc size={14} />
              EXPERIENCIA NFC
            </span>

            <h2>Esto es lo que ve tu cliente al acercar el celular.</h2>

            <p>
              Una página rápida, sin apps y adaptada a cada negocio. Cada visita
              y cada clic queda registrado en el dashboard del dueño.
            </p>

            <div className="biz__aside-card">
              <span>
                <Nfc size={16} />
                Punto activo
              </span>
              <strong>{point ? point.name : "Acceso directo"}</strong>
              <small>
                {point
                  ? `${point.type} · ${point.location || "Sin ubicación"}`
                  : "Sin punto NFC asignado"}
              </small>
            </div>

            {otherPoints.length > 0 && (
              <div className="biz__aside-links">
                <span>Simular otro toque</span>
                {otherPoints.slice(0, 3).map((item) => (
                  <a
                    key={item.id}
                    href={`/b/${business.slug}?p=${item.id}`}
                  >
                    {item.name}
                    <ChevronRight size={14} />
                  </a>
                ))}
              </div>
            )}

            <Link to="/dashboard" className="biz__aside-button">
              <LayoutDashboard size={16} />
              Abrir dashboard
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default BusinessPage;
