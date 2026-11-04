import { Hotel, Scissors, UtensilsCrossed } from "lucide-react";

function UseCases() {
  const useCases = [
    {
      icon: UtensilsCrossed,
      tone: "coral",
      category: "Gastronomía",
      title: "Restaurante",
      description: "Convertí cada mesa en un punto de contacto digital.",
      features: ["Menú digital", "WhatsApp", "Reseñas en Google", "Promociones"],
    },
    {
      icon: Scissors,
      tone: "violet",
      category: "Servicios",
      title: "Barbería",
      description: "Facilitá que tus clientes reserven y vuelvan a encontrarte.",
      features: ["Turnos", "WhatsApp", "Instagram", "Reseñas en Google"],
    },
    {
      icon: Hotel,
      tone: "teal",
      category: "Hospitalidad",
      title: "Hotel",
      description: "Toda la información que un huésped necesita, en un lugar.",
      features: ["Servicios", "WiFi", "Ubicación", "Contacto"],
    },
  ];

  return (
    <section className="lp-section lp-cases" id="casos">
      <div className="lp-container">
        <div className="lp-section-head">
          <span className="lp-eyebrow">Casos de uso</span>
          <h2>
            Una tecnología.
            <span> Diferentes experiencias.</span>
          </h2>
          <p>
            Adaptamos la experiencia digital a las necesidades de cada negocio.
          </p>
        </div>

        <div className="lp-cases__grid">
          {useCases.map((useCase) => {
            const Icon = useCase.icon;
            return (
              <article className="lp-case" key={useCase.title}>
                <div className="lp-case__head">
                  <span
                    className={`lp-case__icon lp-service__icon--${useCase.tone}`}
                  >
                    <Icon size={19} />
                  </span>
                  <span className="lp-case__category">{useCase.category}</span>
                </div>

                <h3>{useCase.title}</h3>
                <p className="lp-case__description">{useCase.description}</p>

                <div className="lp-case__preview">
                  <div className="lp-phone">
                    <div className="lp-phone__screen">
                      <span className="lp-phone__brand">Tu negocio</span>
                      <span
                        className={`lp-phone__hero lp-service__icon--${useCase.tone}`}
                      >
                        <Icon size={24} />
                      </span>
                      <strong>{useCase.title}</strong>
                      <div className="lp-phone__buttons">
                        {useCase.features.slice(0, 3).map((feature) => (
                          <span key={feature}>{feature}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lp-case__features">
                  {useCase.features.map((feature) => (
                    <span key={feature}>{feature}</span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default UseCases;
