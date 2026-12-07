import {
  ArrowRight,
  BarChart3,
  BatteryFull,
  Check,
  ClipboardList,
  Eye,
  LayoutGrid,
  MousePointerClick,
  ScanLine,
  QrCode,
  Signal,
  TrendingUp,
  Wifi,
} from "lucide-react";

const chartBars = [42, 68, 52, 63, 58, 96, 70];

function Hero() {
  return (
    <section className="lp-hero">
      <div className="lp-container lp-hero__grid">
        <div className="lp-hero__content">
          <span className="lp-eyebrow">
            <span className="lp-eyebrow__dot" />
            Toque + QR para negocios
          </span>

          <h1>
            Tu negocio,
            <span> a un toque </span>
            de distancia.
          </h1>

          <p className="lp-hero__lead">
            detoque conecta a tus clientes con tu carta, redes, promociones y
            reseñas a través de una experiencia simple, rápida y personalizada.
          </p>

          <div className="lp-hero__actions">
            <a href="#contacto" className="lp-btn lp-btn--primary lp-btn--lg">
              Quiero mi detoque
              <ArrowRight size={18} />
            </a>

            <a href="#demos" className="lp-btn lp-btn--outline lp-btn--lg">
              Ver demos en vivo
            </a>
          </div>

          <ul className="lp-hero__trust">
            <li>
              <Check size={15} />
              Sin apps
            </li>
            <li>
              <Check size={15} />
              Toque + QR
            </li>
            <li>
              <Check size={15} />
              Listo en 72 horas
            </li>
          </ul>
        </div>

        <div className="lp-hero__visual">
          <div className="lp-hero__halo" />

          <div className="lp-shelf-tag" aria-hidden="true">
            <span className="lp-shelf-tag__label">Punto detoque</span>
            <strong>Listo para mostrador</strong>
            <small>TOQUE-01 · exhibir y escanear</small>
            <i className="lp-shelf-tag__barcode" />
          </div>

          <div className="lp-touch-card">
            <div className="lp-touch-app">
              <div className="lp-touch-app__status">
                <span>9:41</span>
                <span className="lp-touch-app__status-icons">
                  <Signal size={11} />
                  <Wifi size={11} />
                  <BatteryFull size={13} />
                </span>
              </div>

              <div className="lp-touch-app__appbar">
                <span className="lp-touch-app__brand">detoque.</span>
                <span className="lp-touch-app__avatar">CC</span>
              </div>

              <div className="lp-touch-app__screen">
                <div className="lp-touch-app__greeting">
                  <div>
                    <span className="lp-touch-app__eyebrow">Resumen</span>
                    <strong>Hola, Café Central</strong>
                  </div>
                  <span className="lp-touch-app__chip">7 días</span>
                </div>

                <div className="lp-touch-app__metrics">
                  <article className="lp-touch-app__metric">
                    <span className="lp-touch-app__metric-icon lp-touch-app__metric-icon--primary">
                      <MousePointerClick size={13} />
                    </span>
                    <span className="lp-touch-app__metric-label">
                      Interacciones
                    </span>
                    <strong className="lp-touch-app__metric-value">286</strong>
                    <span className="lp-touch-app__metric-delta">+25%</span>
                  </article>

                  <article className="lp-touch-app__metric">
                    <span className="lp-touch-app__metric-icon lp-touch-app__metric-icon--blue">
                      <Eye size={13} />
                    </span>
                    <span className="lp-touch-app__metric-label">Visitas</span>
                    <strong className="lp-touch-app__metric-value">179</strong>
                    <span className="lp-touch-app__metric-delta">+12%</span>
                  </article>
                </div>

                <div className="lp-touch-app__chart">
                  <div className="lp-touch-app__chart-head">
                    <strong>Interacciones</strong>
                    <span>Últimos 7 días</span>
                  </div>
                  <div className="lp-touch-app__bars">
                    {chartBars.map((height, index) => (
                      <span
                        key={`${height}-${index}`}
                        style={{ height: `${height}%` }}
                      />
                    ))}
                  </div>
                  <div className="lp-touch-app__axis">
                    <span>12 nov</span>
                    <span>18 nov</span>
                  </div>
                </div>

                <div className="lp-touch-app__split">
                  <div className="lp-touch-app__split-item">
                    <span className="lp-touch-app__split-icon">
                      <ClipboardList size={13} />
                    </span>
                    <div>
                      <strong>2</strong>
                      <span>Pedidos hoy</span>
                    </div>
                  </div>
                  <div className="lp-touch-app__split-item">
                    <span className="lp-touch-app__split-icon">
                      <ScanLine size={13} />
                    </span>
                    <div>
                      <strong>$15.700</strong>
                      <span>Vendido hoy</span>
                    </div>
                  </div>
                </div>

                <div className="lp-touch-app__list">
                  <div className="lp-touch-app__row">
                    <span className="lp-touch-app__row-icon">
                      <ScanLine size={13} />
                    </span>
                    <span className="lp-touch-app__row-text">
                      <strong>Mesa 1</strong>
                      <span>81 escaneos</span>
                    </span>
                    <span className="lp-touch-app__row-value">+32%</span>
                  </div>
                  <div className="lp-touch-app__row">
                    <span className="lp-touch-app__row-icon">
                      <QrCode size={13} />
                    </span>
                    <span className="lp-touch-app__row-text">
                      <strong>Mostrador</strong>
                      <span>33 escaneos</span>
                    </span>
                    <span className="lp-touch-app__row-value">+8%</span>
                  </div>
                </div>
              </div>

              <div className="lp-touch-app__tabs">
                <span className="is-active">
                  <LayoutGrid size={15} />
                </span>
                <span>
                  <ClipboardList size={15} />
                </span>
                <span>
                  <BarChart3 size={15} />
                </span>
                <span>
                  <ScanLine size={15} />
                </span>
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
