import { Link } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Nfc,
  QrCode,
  Sparkles,
  TrendingUp,
} from "lucide-react";

function Hero() {
  return (
    <section className="lp-hero">
      <div className="lp-container lp-hero__grid">
        <div className="lp-hero__content">
          <span className="lp-eyebrow">
            <span className="lp-eyebrow__dot" />
            NFC + QR para negocios
          </span>

          <h1>
            Tu negocio,
            <span> a un toque </span>
            de distancia.
          </h1>

          <p className="lp-hero__lead">
            Conectá a tus clientes con tu carta, redes, promociones y reseñas a
            través de una experiencia simple, rápida y personalizada.
          </p>

          <div className="lp-hero__actions">
            <a href="#contacto" className="lp-btn lp-btn--primary lp-btn--lg">
              Quiero mi solución
              <ArrowRight size={18} />
            </a>

            <Link to="/login" className="lp-btn lp-btn--outline lp-btn--lg">
              Ver dashboard demo
            </Link>
          </div>

          <ul className="lp-hero__trust">
            <li>
              <Check size={15} />
              Sin apps
            </li>
            <li>
              <Check size={15} />
              NFC + QR
            </li>
            <li>
              <Check size={15} />
              Listo en 72 horas
            </li>
          </ul>
        </div>

        <div className="lp-hero__visual">
          <div className="lp-hero__halo" />

          <div className="lp-nfc-card">
            <div className="lp-nfc-card__top">
              <span>NFC</span>
              <Nfc size={20} />
            </div>

            <div className="lp-nfc-card__body">
              <span className="lp-nfc-card__badge">
                <Sparkles size={14} />
                Interacción
              </span>

              <h2>Acercá tu celular</h2>
              <p>Descubrí el menú, promos y contacto de tu negocio favorito.</p>

              <div className="lp-nfc-card__qr">
                <QrCode size={34} />
              </div>
            </div>
          </div>

          <div className="lp-float lp-float--a">
            <span className="lp-float__icon">
              <TrendingUp size={16} />
            </span>
            <div>
              <strong>+1.248</strong>
              <span>interacciones</span>
            </div>
          </div>

          <div className="lp-float lp-float--b">
            <span className="lp-float__dot" />
            <div>
              <strong>Reseña enviada</strong>
              <span>Google · ahora</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
