import { Check } from "lucide-react";

const PLANS = [
  {
    name: "START",
    description: "Para comenzar a conectar tu negocio.",
    price: "$25.000",
    priceNote: "Pago único · 1 punto detoque + QR",
    featured: false,
    features: [
      "1 punto detoque + QR",
      "Página digital personalizada",
      "Información del negocio",
      "WhatsApp y redes sociales",
      "Enlace a Google",
    ],
    button: "Quiero empezar",
  },
  {
    name: "PRO",
    description: "Para negocios que quieren aprovechar más.",
    price: "$45.000",
    priceNote: "Pago único · hasta 3 puntos detoque",
    featured: true,
    features: [
      "Todo lo incluido en START",
      "Múltiples puntos detoque",
      "Menú o catálogo digital",
      "Promociones",
      "Personalización avanzada",
      "Estadísticas de interacción",
    ],
    button: "Elegir PRO",
  },
  {
    name: "BUSINESS",
    description: "Para empresas y negocios con múltiples puntos.",
    price: null,
    priceNote: "Presupuesto según alcance",
    featured: false,
    features: [
      "Múltiples sucursales",
      "Múltiples puntos detoque",
      "Dashboard centralizado",
      "Estadísticas avanzadas",
      "Gestión de contenidos",
      "Soluciones personalizadas",
    ],
    button: "Hablar con nosotros",
  },
];

function Pricing() {
  const plans = PLANS;

  return (
    <section className="lp-section lp-pricing" id="planes">
      <div className="lp-container">
        <div className="lp-section-head">
          <span className="lp-eyebrow">Soluciones para cada negocio</span>
          <h2>
            Empezá simple.
            <span> Crecé cuando quieras.</span>
          </h2>
          <p>
            Elegí la solución que mejor se adapta a tu negocio. Podés comenzar
            con un solo punto y ampliar cuando lo necesites.
          </p>
        </div>

        <div className="lp-pricing__grid">
          {plans.map((plan) => (
            <article
              className={`lp-plan ${plan.featured ? "lp-plan--featured" : ""}`}
              key={plan.name}
            >
              {plan.featured && (
                <span className="lp-plan__badge">Más elegido</span>
              )}

              <div className="lp-plan__head">
                <span className="lp-plan__name">{plan.name}</span>
                <h3>{plan.price ? `Desde ${plan.price}` : "A medida"}</h3>
                <p className="lp-plan__note">{plan.priceNote}</p>
                <p>{plan.description}</p>
              </div>

              <ul className="lp-plan__features">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <Check size={15} />
                    {feature}
                  </li>
                ))}
              </ul>

              <a
                href="#contacto"
                className={`lp-btn ${
                  plan.featured ? "lp-btn--light" : "lp-btn--outline"
                } lp-plan__button`}
              >
                {plan.button}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Pricing;
