function UseCases() {
  const useCases = [
    {
      icon: "🍔",
      category: "GASTRONOMÍA",
      title: "Restaurante",
      description:
        "Convertí cada mesa en un punto de contacto digital.",
      features: [
        "Menú digital",
        "WhatsApp",
        "Reseñas en Google",
        "Promociones"
      ]
    },
    {
      icon: "💈",
      category: "SERVICIOS",
      title: "Barbería",
      description:
        "Facilitá que tus clientes reserven y vuelvan a encontrarte.",
      features: [
        "Turnos",
        "WhatsApp",
        "Instagram",
        "Reseñas en Google"
      ]
    },
    {
      icon: "🏨",
      category: "HOSPITALIDAD",
      title: "Hotel",
      description:
        "Toda la información que un huésped necesita, en un solo lugar.",
      features: [
        "Servicios",
        "WiFi",
        "Ubicación",
        "Contacto"
      ]
    }
  ];

  return (
    <section className="use-cases" id="casos">

      <div className="container">

        <div className="section-header">
          <span className="section-eyebrow">
            CASOS DE USO
          </span>

          <h2>
            Una tecnología.
            <span> Diferentes experiencias.</span>
          </h2>

          <p>
            Adaptamos la experiencia digital a las necesidades
            de cada negocio.
          </p>
        </div>

        <div className="use-cases__grid">

          {useCases.map((useCase) => (
            <article
              className="use-case"
              key={useCase.title}
            >

              <div className="use-case__header">

                <div className="use-case__icon">
                  {useCase.icon}
                </div>

                <span className="use-case__category">
                  {useCase.category}
                </span>

              </div>

              <h3>{useCase.title}</h3>

              <p className="use-case__description">
                {useCase.description}
              </p>

              <div className="use-case__preview">

                <div className="phone">

                  <div className="phone__camera" />

                  <div className="phone__screen">

                    <span className="phone__logo">
                      Tu negocio
                    </span>

                    <div className="phone__hero">
                      {useCase.icon}
                    </div>

                    <strong>
                      {useCase.title}
                    </strong>

                    <div className="phone__buttons">

                      {useCase.features
                        .slice(0, 3)
                        .map((feature) => (
                          <span key={feature}>
                            {feature}
                          </span>
                        ))}

                    </div>

                  </div>

                </div>

              </div>

              <div className="use-case__features">

                {useCase.features.map((feature) => (
                  <span key={feature}>
                    ✓ {feature}
                  </span>
                ))}

              </div>

            </article>
          ))}

        </div>

      </div>

    </section>
  );
}

export default UseCases;