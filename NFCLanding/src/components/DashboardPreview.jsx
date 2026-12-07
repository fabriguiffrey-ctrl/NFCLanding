import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BarChart3,
  Eye,
  FileText,
  LayoutDashboard,
  ScanLine,
  QrCode,
  Settings,
  Star,
  TrendingUp,
} from "lucide-react";

import { DEMO_SLUG } from "../data/seed";

function DashboardPreview() {
  const points = [
    { name: "Mesa 1", type: "detoque", interactions: 324 },
    { name: "Mesa 2", type: "detoque", interactions: 287 },
    { name: "Mostrador", type: "QR", interactions: 198 },
    { name: "Recepción", type: "detoque", interactions: 156 },
  ];

  const bars = [48, 62, 55, 74, 68, 86, 79, 95, 82, 100, 91, 97];

  return (
    <section className="lp-section lp-preview" id="dashboard">
      <div className="lp-container">
        <div className="lp-section-head lp-section-head--split">
          <div>
            <span className="lp-eyebrow">Tu negocio, bajo control</span>
            <h2>
              Una plataforma para
              <span> entender cada interacción.</span>
            </h2>
          </div>

          <div className="lp-section-head__side">
            <p>
              Administrá tus puntos detoque, contenidos e interacciones desde un
              solo lugar. Tomá decisiones con datos reales.
            </p>
            <Link to="/login" className="lp-btn lp-btn--primary">
              Abrir dashboard demo
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="lp-window">
          <div className="lp-window__bar">
            <span className="lp-window__dots">
              <i />
              <i />
              <i />
            </span>
            <span className="lp-window__url">app.detoque.app</span>
            <span className="lp-window__bar-spacer" />
          </div>

          <div className="lp-window__body">
            <aside className="lp-dash-side">
              <span className="lp-dash-side__brand">
                detoque<span>.</span>
              </span>

              <span className="lp-dash-side__biz">
                <span className="lp-dash-side__avatar">☕</span>
                <span>
                  <strong>Café Central</strong>
                  <small>Plan PRO</small>
                </span>
              </span>

              <nav className="lp-dash-side__nav">
                <span className="is-active">
                  <LayoutDashboard size={15} />
                  Resumen
                </span>
                <span>
                  <ScanLine size={15} />
                  Puntos detoque
                </span>
                <span>
                  <FileText size={15} />
                  Contenido
                </span>
                <span>
                  <BarChart3 size={15} />
                  Estadísticas
                </span>
                <span>
                  <Settings size={15} />
                  Configuración
                </span>
              </nav>
            </aside>

            <div className="lp-dash-main">
              <div className="lp-dash-main__top">
                <div>
                  <span>NEGOCIO</span>
                  <strong>Café Central</strong>
                </div>
                <span className="lp-dash-main__status">● Activo</span>
              </div>

              <div className="lp-dash-metrics">
                <article>
                  <span className="lp-dash-metrics__label">
                    <TrendingUp size={14} />
                    Interacciones
                  </span>
                  <strong>1.248</strong>
                  <small>↑ 18% este mes</small>
                </article>
                <article>
                  <span className="lp-dash-metrics__label">
                    <Star size={14} />
                    Reseñas
                  </span>
                  <strong>87</strong>
                  <small>↑ 12% este mes</small>
                </article>
                <article>
                  <span className="lp-dash-metrics__label">
                    <Eye size={14} />
                    Visitas
                  </span>
                  <strong>934</strong>
                  <small>Últimos 30 días</small>
                </article>
              </div>

              <div className="lp-dash-chart">
                <div className="lp-dash-chart__head">
                  <span>Interacciones por día</span>
                  <strong>Últimos 12 días</strong>
                </div>
                <div className="lp-dash-chart__bars">
                  {bars.map((height, index) => (
                    <span
                      key={index}
                      style={{ height: `${height}%` }}
                      className={index === bars.length - 1 ? "is-last" : ""}
                    />
                  ))}
                </div>
              </div>

              <div className="lp-dash-points">
                <div className="lp-dash-points__head">
                  <span>Puntos digitales</span>
                  <strong>Rendimiento por ubicación</strong>
                </div>
                <div className="lp-dash-points__grid">
                  {points.map((point) => (
                    <div className="lp-dash-point" key={point.name}>
                      <span className="lp-dash-point__icon">
                        {point.type === "QR" ? (
                          <QrCode size={15} />
                        ) : (
                          <ScanLine size={15} />
                        )}
                      </span>
                      <span className="lp-dash-point__info">
                        <strong>{point.name}</strong>
                        <small>{point.type}</small>
                      </span>
                      <b>{point.interactions}</b>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lp-preview__actions">
          <Link
            to={`/b/${DEMO_SLUG}`}
            className="lp-btn lp-btn--outline"
            target="_blank"
            rel="noreferrer"
          >
            Ver página pública
          </Link>
          <Link to="/login" className="lp-btn lp-btn--ghost">
            Explorar el dashboard
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default DashboardPreview;
