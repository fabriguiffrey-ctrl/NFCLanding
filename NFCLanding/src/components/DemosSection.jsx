import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import { getPublicBusiness } from "../lib/publicApi";

const DEMOS = [
  {
    slug: "cafe-central",
    point: "mesa-1",
    variant: "lp-demo-card--cafe",
    tag: "Demo 01 · Gastronomía",
    subtitle: "A un toque del menú, las promos y las reseñas.",
    description:
      "Menú digital, promociones del día, reseñas en Google y contacto directo desde cada mesa.",
    features: ["Menú", "Promos", "WhatsApp", "Reseñas"],
    fallback: {
      logoEmoji: "☕",
      name: "Café Central",
      category: "Cafetería de especialidad",
      tagline: "El mejor café de la ciudad",
    },
  },
  {
    slug: "celsius-instituto",
    point: "aula-1",
    variant: "lp-demo-card--academia",
    tag: "Demo 02 · Educación",
    subtitle: "+110 cursos presenciales y online.",
    description:
      "Una experiencia académica con catálogo de cursos, certificación, sedes y contacto para inscribirse.",
    features: ["Cursos", "Certificación", "Sedes", "Inscripción"],
    fallback: {
      logoEmoji: "🎓",
      name: "Instituto Celsius",
      category: "Instituto de oficios",
      tagline: "Formación que cambia tu vida",
    },
  },
];

function DemosSection() {
  const [businesses, setBusinesses] = useState({});

  useEffect(() => {
    const controller = new AbortController();

    Promise.all(
      DEMOS.map((demo) =>
        getPublicBusiness(demo.slug, controller.signal)
          .then((business) => [demo.slug, business])
          .catch(() => [demo.slug, null])
      )
    ).then((entries) => {
      if (!controller.signal.aborted) {
        setBusinesses(Object.fromEntries(entries));
      }
    });

    return () => controller.abort();
  }, []);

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
          {DEMOS.map((demo) => {
            const business = businesses[demo.slug];
            const logoEmoji = business?.logoEmoji || demo.fallback.logoEmoji;
            const name = business?.name || demo.fallback.name;
            const category = business?.category || demo.fallback.category;
            const tagline = business?.tagline || demo.fallback.tagline;

            return (
              <article
                key={demo.slug}
                className={`lp-demo-card ${demo.variant}`}
              >
                <div className="lp-demo-card__visual">
                  <div className="lp-demo-mini">
                    <div className="lp-demo-mini__bar">
                      <i />
                      <i />
                      <i />
                      <span>
                        detoque.app/b/{demo.slug}?p={demo.point}
                      </span>
                    </div>
                    <div className="lp-demo-mini__body">
                      <div className="lp-demo-mini__brand">
                        <span>{logoEmoji}</span>
                        <div>
                          <strong>{name}</strong>
                          <small>{category}</small>
                        </div>
                      </div>
                      <div className="lp-demo-mini__hero">
                        <strong>{tagline}</strong>
                        <span>{demo.subtitle}</span>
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
                  <span className="lp-demo-card__tag">{demo.tag}</span>
                  <h3>{name}</h3>
                  <p>{demo.description}</p>
                  <ul className="lp-demo-card__features">
                    {demo.features.map((feature) => (
                      <li key={feature}>{feature}</li>
                    ))}
                  </ul>
                  <div className="lp-demo-card__actions">
                    <Link
                      to={`/b/${demo.slug}?p=${demo.point}`}
                      className="lp-btn lp-btn--primary"
                    >
                      Abrir demo
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default DemosSection;
