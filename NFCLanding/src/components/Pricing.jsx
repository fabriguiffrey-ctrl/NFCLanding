function Pricing() {
  const plans = [
    {
      name: "START",
      description: "Para comenzar a conectar tu negocio.",
      price: "Consultar",
      featured: false,
      features: [
        "1 dispositivo NFC + QR",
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
      price: "Consultar",
      featured: true,
      features: [
        "Todo lo incluido en START",
        "Múltiples dispositivos NFC",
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
      price: "A medida",
      featured: false,
      features: [
        "Múltiples sucursales",
        "Múltiples puntos NFC",
        "Dashboard centralizado",
        "Estadísticas avanzadas",
        "Gestión de contenidos",
        "Soluciones personalizadas",
      ],
      button: "Hablar con nosotros",
    },
  ];

  return (
    <section className="pricing" id="planes">
      <div className="container">

        <div className="section-header">
          <span className="section-eyebrow">
            SOLUCIONES PARA CADA NEGOCIO
          </span>

          <h2>
            Empezá simple.
            <span> Crecé cuando quieras.</span>
          </h2>

          <p>
            Elegí la solución que mejor se adapta a tu negocio.
            Podés comenzar con un solo punto y ampliar cuando lo necesites.
          </p>
        </div>

        <div className="pricing__grid">

          {plans.map((plan) => (
            <article
              className={`pricing-card ${
                plan.featured ? "pricing-card--featured" : ""
              }`}
              key={plan.name}
            >

              {plan.featured && (
                <span className="pricing-card__badge">
                  MÁS ELEGIDO
                </span>
              )}

              <div className="pricing-card__header">

                <span className="pricing-card__name">
                  {plan.name}
                </span>

                <h3>
                  {plan.price}
                </h3>

                <p>
                  {plan.description}
                </p>

              </div>

              <ul className="pricing-card__features">

                {plan.features.map((feature) => (
                  <li key={feature}>
                    <span>✓</span>
                    {feature}
                  </li>
                ))}

              </ul>

              <a
                href="#contacto"
                className={`pricing-card__button ${
                  plan.featured
                    ? "pricing-card__button--primary"
                    : ""
                }`}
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