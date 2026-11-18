import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  AtSign,
  ArrowLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  MapPin,
  Minus,
  Plus,
  MessageCircle,
  Phone,
  ShoppingBag,
  Sparkles,
  Star,
  UtensilsCrossed,
} from "lucide-react";

import CartSheet from "../components/public/CartSheet";
import FeedbackForm from "../components/public/FeedbackForm";
import OrderTracker from "../components/public/OrderTracker";
import { useApp } from "../store/useApp";
import { getTemplate } from "../data/templates";
import { feedbackPrompt } from "../lib/feedback";
import {
  cartTotalCents,
  emptyCart,
  formatCurrency,
  lastOrderKey,
  loadCart,
  loadLastOrderId,
  resolveCartLines,
  saveCart,
  saveLastOrderId,
} from "../lib/orders";

function BusinessView({ slug }) {
  const [searchParams] = useSearchParams();
  const {
    getBusinessData,
    recordEvent,
    orders,
    feedback,
    placeOrder,
    addFeedback,
  } = useApp();
  const { business, points } = getBusinessData(slug);
  const pointId = searchParams.get("p");
  const point = points.find(
    (item) => item.id === pointId || item.code === pointId
  );
  const viewed = useRef(false);
  const site = business?.site;
  const sections = site?.sections || {};
  const template = getTemplate(site?.template || business?.siteTemplate);
  const isSectionVisible = (key) => sections[key]?.visible !== false;

  const fulfillmentModes =
    business?.fulfillmentModes?.length > 0
      ? business.fulfillmentModes
      : ["pickup"];
  const [cart, setCart] = useState(() => loadCart(slug));
  const [lastOrderId, setLastOrderId] = useState(() => loadLastOrderId(slug));
  const [cartOpen, setCartOpen] = useState(false);
  const [fulfillment, setFulfillment] = useState(() => fulfillmentModes[0]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (viewed.current || !business) return;
    viewed.current = true;
    recordEvent(business.slug, point?.id || null, "view", {
      source: point ? "nfc" : "direct",
    });
  }, [business, point, recordEvent]);

  useEffect(() => {
    saveCart(slug, cart);
  }, [slug, cart]);

  const activeFulfillment = fulfillmentModes.includes(fulfillment)
    ? fulfillment
    : fulfillmentModes[0];

  const lines = resolveCartLines(cart, business?.menu || []);

  const totalCents = cartTotalCents(lines);
  const totalUnits = lines.reduce((sum, line) => sum + line.qty, 0);

  const lastOrder =
    orders.find((order) => order.id === lastOrderId) || null;

  const testimonials = feedback
    .filter((item) => item.businessId === business?.slug && item.published)
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 6);

  if (!business) {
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

  const commerceEnabled = business.commerceEnabled !== false;
  const feedbackEnabled = business.feedbackEnabled !== false;
  const hideBrand = site?.hideBrand && business.plan !== "START";
  const track = (type) => recordEvent(business.slug, point?.id || null, type);
  const MenuIcon = template.theme === "academia" ? GraduationCap : UtensilsCrossed;

  const qtyFor = (menuItemId) =>
    cart.items.find((line) => line.menuItemId === menuItemId)?.qty || 0;

  const addItem = (menuItemId) => {
    setCart((prev) => {
      const exists = prev.items.find(
        (line) => line.menuItemId === menuItemId
      );
      const items = exists
        ? prev.items.map((line) =>
            line.menuItemId === menuItemId
              ? { ...line, qty: line.qty + 1 }
              : line
          )
        : [...prev.items, { menuItemId, qty: 1 }];
      return {
        ...prev,
        items,
        pointId: point?.id || prev.pointId || null,
        updatedAt: Date.now(),
      };
    });
  };

  const decrementItem = (menuItemId) => {
    setCart((prev) => {
      const items = prev.items
        .map((line) =>
          line.menuItemId === menuItemId
            ? { ...line, qty: line.qty - 1 }
            : line
        )
        .filter((line) => line.qty > 0);
      return { ...prev, items, updatedAt: Date.now() };
    });
  };

  const removeItem = (menuItemId) => {
    setCart((prev) => ({
      ...prev,
      items: prev.items.filter((line) => line.menuItemId !== menuItemId),
      updatedAt: Date.now(),
    }));
  };

  const handleConfirm = () => {
    if (lines.length === 0) return;

    if (activeFulfillment === "delivery") {
      if (!customerName.trim()) {
        setError("Ingresá tu nombre para la entrega.");
        return;
      }
      if (!address.trim()) {
        setError("Ingresá la dirección de entrega.");
        return;
      }
    }

    const order = placeOrder({
      businessId: business.slug,
      pointId: point?.id || cart.pointId || null,
      items: cart.items,
      fulfillment: activeFulfillment,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      address: address.trim(),
      note: note.trim(),
    });

    if (!order) {
      setError("No pudimos registrar el pedido. Probá de nuevo.");
      return;
    }

    saveLastOrderId(business.slug, order.id);
    setLastOrderId(order.id);
    setCart(emptyCart());
    setCartOpen(false);
    setError("");
    setCustomerName("");
    setCustomerPhone("");
    setAddress("");
    setNote("");
  };

  const dismissTracker = () => {
    setLastOrderId(null);
    try {
      window.localStorage.removeItem(lastOrderKey(business.slug));
    } catch {
      // Ignore storage errors.
    }
  };

  const defaultHint = (type) => {
    if (type === "whatsapp") return "Escribinos";
    if (type === "instagram")
      return business.instagram ? `@${business.instagram}` : "Nuestro perfil";
    if (type === "review") return "Google";
    if (type === "menu")
      return sections.catalog?.hint || business.menuHint || "Productos y precios";
    if (type === "location") return business.address || "Ubicación";
    if (type === "call") return business.phone || "Teléfono";
    return "";
  };

  const actionHref = (type) => {
    if (type === "whatsapp") {
      return `https://wa.me/${business.whatsapp}?text=${encodeURIComponent(
        `Hola ${business.name}! Te contacto desde su página NFC.`
      )}`;
    }
    if (type === "instagram") return `https://instagram.com/${business.instagram}`;
    if (type === "review") return business.reviewUrl;
    if (type === "menu") return "#menu";
    if (type === "location") return business.mapUrl;
    if (type === "call")
      return `tel:${(business.phone || "").replace(/\s+/g, "")}`;
    return "";
  };

  const pointOverrides = point?.overrides?.actions || {};
  const actions = (site?.actions || [])
    .filter((action) => {
      if (action.visible === false) return false;
      return pointOverrides[action.type]?.visible !== false;
    })
    .map((action) => {
      const override = pointOverrides[action.type] || {};
      const external = ["whatsapp", "instagram", "review", "location"].includes(
        action.type
      );
      return {
        type: action.type,
        label: override.label || action.label,
        hint: override.hint || action.hint || defaultHint(action.type),
        href: actionHref(action.type),
        external,
        icon:
          action.type === "whatsapp"
            ? MessageCircle
            : action.type === "instagram"
              ? AtSign
              : action.type === "review"
                ? Star
                : action.type === "menu"
                  ? template.theme === "academia"
                    ? GraduationCap
                    : UtensilsCrossed
                  : action.type === "location"
                    ? MapPin
                    : Phone,
      };
    });

  return (
    <div
      className={`biz biz--${template.theme} site-template--${template.id}`}
      style={{
        "--brand": business.brandColor,
        "--brand-dark": business.brandDark || "#2a1710",
        "--brand-accent": business.brandAccent || business.brandColor,
      }}
    >
      <div className="biz__shell">
        <div className="biz__toolbar">
          <Link to="/" className="biz__back">
            <ArrowLeft size={16} />
            Volver al sitio
          </Link>
        </div>

        <div className="biz__layout">
          <div className="biz__phone">
            {isSectionVisible("hero") && (
              <header className="biz__hero">
                <div className="biz__hero-glow" />
                {site?.heroImage && (
                  <img
                    className="biz__hero-photo"
                    src={site.heroImage}
                    alt=""
                    aria-hidden="true"
                  />
                )}

                <div className="biz__logo">
                  {site?.logoUrl ? (
                    <img src={site.logoUrl} alt={business.name} />
                  ) : (
                    business.logoEmoji
                  )}
                </div>

                <span className="biz__category">{business.category}</span>
                <h1>{sections.hero?.title || business.name}</h1>
                <p>{sections.hero?.subtitle || business.tagline}</p>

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
              </header>
            )}
            {lastOrder && (
              <OrderTracker order={lastOrder} onDismiss={dismissTracker} />
            )}

            {isSectionVisible("actions") && actions.length > 0 && (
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
            )}

            {isSectionVisible("promos") && business.promos.length > 0 && (
              <section className="biz__section">
                <div className="biz__section-title">
                  <Sparkles size={18} />
                  <h2>{sections.promos?.title || business.promoTitle}</h2>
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

            {isSectionVisible("catalog") && (
              <section className="biz__section" id="menu">
                <div className="biz__section-title">
                  <MenuIcon size={18} />
                  <h2>{sections.catalog?.title || business.menuTitle}</h2>
                </div>

                <div className="biz__menu">
                  {business.menu.map((item) => {
                  const qty = qtyFor(item.id);
                  return (
                    <article className="biz-menu-item" key={item.id}>
                      <div className="biz-menu-item__info">
                        <strong>{item.name}</strong>
                        <span>{item.description}</span>
                        <b>{item.price}</b>
                      </div>

                      {commerceEnabled && (
                        <div className="biz-menu-item__actions">
                          {qty > 0 ? (
                            <div className="biz-stepper">
                              <button
                                type="button"
                                onClick={() => decrementItem(item.id)}
                                aria-label={`Quitar uno de ${item.name}`}
                              >
                                <Minus size={14} />
                              </button>
                              <b>{qty}</b>
                              <button
                                type="button"
                                onClick={() => addItem(item.id)}
                                aria-label={`Agregar uno de ${item.name}`}
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              className="biz-menu-item__add"
                              onClick={() => addItem(item.id)}
                            >
                              <Plus size={14} />
                              Agregar
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
            )}

            {isSectionVisible("testimonials") && testimonials.length > 0 && (
              <section className="biz__section">
                <div className="biz__section-title">
                  <Star size={18} />
                  <h2>
                    {sections.testimonials?.title || "Experiencias de clientes"}
                  </h2>
                </div>

                <div className="biz-testimonials">
                  {testimonials.map((item) => (
                    <article className="biz-testimonial" key={item.id}>
                      <div className="biz-stars" aria-label={`${item.rating} de 5`}>
                        {Array.from({ length: 5 }, (_, index) => (
                          <Star
                            key={index}
                            size={14}
                            fill={
                              index < item.rating ? "currentColor" : "none"
                            }
                          />
                        ))}
                      </div>
                      {item.message && <p>{item.message}</p>}
                      <span>{item.name || "Cliente"}</span>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {feedbackEnabled && (
              <div className="biz__section">
                <FeedbackForm
                  title={feedbackPrompt(business)}
                  onSubmit={(payload) => {
                    addFeedback({ businessId: business.slug, ...payload });
                    track("feedback");
                  }}
                />
              </div>
            )}

            {isSectionVisible("location") && (
              <section className="biz__section">
                <div className="biz__section-title">
                  <MapPin size={18} />
                  <h2>
                    {sections.location?.title || "Dónde encontrarnos"}
                  </h2>
                </div>

                <div className="biz-location">
                  <span>
                    <MapPin size={15} />
                    {business.address || "Dirección a confirmar"}
                  </span>
                  <span>
                    <Clock size={15} />
                    {business.hours || "Horarios a confirmar"}
                  </span>
                  {business.mapUrl && (
                    <a
                      href={business.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => track("location")}
                    >
                      Ver en el mapa
                      <ChevronRight size={14} />
                    </a>
                  )}
                </div>
              </section>
            )}

            {isSectionVisible("cta") && (
              <section className="biz__section">
                <div className="biz-cta">
                  <strong>{sections.cta?.title || "¿Listo para visitarnos?"}</strong>
                  {sections.cta?.text && <p>{sections.cta.text}</p>}
                  <a
                    className="biz-cta__button"
                    href={sections.cta?.buttonHref || actionHref("whatsapp")}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => track("whatsapp")}
                  >
                    <MessageCircle size={16} />
                    {sections.cta?.buttonLabel || "Escribinos por WhatsApp"}
                  </a>
                </div>
              </section>
            )}

            {isSectionVisible("footer") && (
              <footer className="biz__footer">
                {!hideBrand && (
                  <span>
                    Hecho con <strong>detoque.</strong>
                  </span>
                )}
                <span>{sections.footer?.text || business.description}</span>
              </footer>
            )}
          </div>
        </div>
      </div>

      {commerceEnabled && totalUnits > 0 && (
        <button
          type="button"
          className="biz-cart-bar"
          onClick={() => setCartOpen(true)}
        >
          <span className="biz-cart-bar__icon">
            <ShoppingBag size={18} />
            <b>{totalUnits}</b>
          </span>
          <span className="biz-cart-bar__label">Ver pedido</span>
          <strong>{formatCurrency(totalCents)}</strong>
        </button>
      )}

      {commerceEnabled && (
        <CartSheet
          open={cartOpen}
          lines={lines}
          totalCents={totalCents}
          fulfillment={activeFulfillment}
          fulfillmentModes={fulfillmentModes}
          customerName={customerName}
          customerPhone={customerPhone}
          address={address}
          note={note}
          error={error}
          onClose={() => setCartOpen(false)}
          onIncrement={addItem}
          onDecrement={decrementItem}
          onRemove={removeItem}
          onFulfillmentChange={setFulfillment}
          onCustomerNameChange={setCustomerName}
          onCustomerPhoneChange={setCustomerPhone}
          onAddressChange={setAddress}
          onNoteChange={setNote}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  );
}

function BusinessPage() {
  const { slug } = useParams();

  return <BusinessView key={slug} slug={slug} />;
}

export default BusinessPage;
