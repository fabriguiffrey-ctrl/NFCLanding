function Services() {
  const services = [
    {
      icon: "⭐",
      title: "Reputación",
      description:
        "Facilitá que tus clientes compartan su experiencia y dejen una reseña en Google.",
      tag: "Ideal para",
      target: "Restaurantes · Hoteles · Comercios"
    },
    {
      icon: "📋",
      title: "Menú & Catálogo",
      description:
        "Mostrá tus productos y servicios desde cualquier celular, sin necesidad de imprimir.",
      tag: "Ideal para",
      target: "Restaurantes · Cafeterías · Comercios"
    },
    {
      icon: "📱",
      title: "Contacto",
      description:
        "Reuní WhatsApp, teléfono, redes sociales y ubicación en un solo lugar.",
      tag: "Ideal para",
      target: "Todo tipo de negocio"
    },
    {
      icon: "🎁",
      title: "Promociones",
      description:
        "Convertí el punto de contacto en una puerta de entrada para campañas y beneficios.",
      tag: "Ideal para",
      target: "Comercios · Gastronomía · Servicios"
    },
    {
      icon: "🌐",
      title: "Página web",
      description:
        "Una landing personalizada para presentar tu negocio y facilitar el contacto.",
      tag: "Ideal para",
      target: "Emprendedores · PyMEs · Profesionales"
    },
    {
      icon: "📊",
      title: "Estadísticas",
      description:
        "Conocé cómo interactúan tus clientes con tus puntos digitales.",
      tag: "Disponible en",
      target: "Planes Pro y Business"
    }
  ];

  return (
    <section className="services" id="servicios">
      <div className="container">

        <div className="section-header">
          <span className="section-eyebrow">
            SOLUCIONES DIGITALES
          </span>

          <h2>
            Un solo punto.
            <span> Muchas posibilidades.</span>
          </h2>

          <p>
            Elegí qué querés ofrecerle a tus clientes y nosotros
            nos encargamos de construir la experiencia digital.
          </p>
        </div>

        <div className="services__grid">

          {services.map((service) => (
            <article className="service-card" key={service.title}>

              <div className="service-card__icon">
                {service.icon}
              </div>

              <h3>{service.title}</h3>

              <p className="service-card__description">
                {service.description}
              </p>

              <div className="service-card__target">
                <span>{service.tag}</span>
                <strong>{service.target}</strong>
              </div>

            </article>
          ))}

        </div>

      </div>
    </section>
  );
}

export default Services;