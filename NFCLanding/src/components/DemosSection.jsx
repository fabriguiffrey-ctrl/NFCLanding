import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

function DemosSection() {
  return (
    <section className="lp-section lp-demos" id="demos">
      <div className="lp-container">
        <div className="lp-section-head">
          <span className="lp-eyebrow">Demos en vivo</span>
          <h2>
            Dos negocios.
            <span> Dos identidades.</span>
          </h2>
          <p>
            La misma tecnología, adaptada a la personalidad de cada negocio.
            Entrá y probá la experiencia como si fueras un cliente.
          </p>
        </div>

        <div className="lp-demos__grid">
          <article className="lp-demo-card lp-demo-card--cafe">
            <div className="lp-demo-card__visual">
              <div className="lp-demo-mini">
                <div className="lp-demo-mini__bar">
                  <i />
                  <i />
                  <i />
                  <span>detoque.app/b/cafe-central?p=mesa-1</span>
                </div>
                <div className="lp-demo-mini__body">
                  <div className="lp-demo-mini__brand">
                    <span>☕</span>
                    <div>
                      <strong>Café Central</strong>
                      <small>Cafetería de especialidad</small>
                    </div>
                  </div>
                  <div className="lp-demo-mini__hero">
                    <strong>El mejor café de la ciudad</strong>
                    <span>A un toque del menú, las promos y las reseñas.</span>
                  </div>
                  <div className="lp-demo-mini__rows">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>

            <div className="lp-demo-card__body">
              <span className="lp-demo-card__tag">Demo 01 · Gastronomía</span>
              <h3>Café Central</h3>
              <p>
                Menú digital, promociones del día, reseñas en Google y contacto
                directo desde cada mesa.
              </p>
              <ul className="lp-demo-card__features">
                <li>Menú</li>
                <li>Promos</li>
                <li>WhatsApp</li>
                <li>Reseñas</li>
              </ul>
              <div className="lp-demo-card__actions">
                <Link
                  to="/b/cafe-central?p=mesa-1"
                  className="lp-btn lp-btn--primary"
                >
                  Abrir demo
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </article>

          <article className="lp-demo-card lp-demo-card--academia">
            <div className="lp-demo-card__visual">
              <div className="lp-demo-mini">
                <div className="lp-demo-mini__bar">
                  <i />
                  <i />
                  <i />
                  <span>detoque.app/b/celsius-instituto?p=aula-1</span>
                </div>
                <div className="lp-demo-mini__body">
                  <div className="lp-demo-mini__brand">
                    <span>🎓</span>
                    <div>
                      <strong>Instituto Celsius</strong>
                      <small>Instituto de oficios</small>
                    </div>
                  </div>
                  <div className="lp-demo-mini__hero">
                    <strong>Formación que cambia tu vida</strong>
                    <span>+110 cursos presenciales y online.</span>
                  </div>
                  <div className="lp-demo-mini__rows">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>

            <div className="lp-demo-card__body">
              <span className="lp-demo-card__tag">Demo 02 · Educación</span>
              <h3>Instituto Celsius</h3>
              <p>
                Una experiencia académica con catálogo de cursos, certificación,
                sedes y contacto para inscribirse.
              </p>
              <ul className="lp-demo-card__features">
                <li>Cursos</li>
                <li>Certificación</li>
                <li>Sedes</li>
                <li>Inscripción</li>
              </ul>
              <div className="lp-demo-card__actions">
                <Link
                  to="/b/celsius-instituto?p=aula-1"
                  className="lp-btn lp-btn--primary"
                >
                  Abrir demo
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default DemosSection;
