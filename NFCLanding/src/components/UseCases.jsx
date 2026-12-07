const ICONS = {
  restaurante: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 2v7a3 3 0 0 0 3 3h1a3 3 0 0 0 3-3V2" />
      <path d="M7.5 12v10" />
      <path d="M18 2c-1.7 1-2.5 3-2.5 5.5V13H19" />
      <path d="M18 13v9" />
      <path d="M15.5 7.5H19" />
    </svg>
  ),
  barberia: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="6" cy="6" r="3.2" />
      <circle cx="6" cy="18" r="3.2" />
      <path d="M20 4 8.6 15.4" />
      <path d="M14.5 14.5 20 20" />
      <path d="m8.6 8.6 3.4 3.4" />
    </svg>
  ),
  hotel: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 19V6" />
      <path d="M21 19v-7a3 3 0 0 0-3-3H8" />
      <path d="M3 13h18" />
      <circle cx="7.5" cy="9.5" r="2.5" />
      <path d="M3 19h18" />
    </svg>
  )
};

const SIGNAL_ICON = (
  <svg width="10" height="7" viewBox="0 0 14 10" fill="currentColor" aria-hidden="true">
    <rect x="0" y="6.5" width="2.4" height="3.5" rx="1" />
    <rect x="3.8" y="4.5" width="2.4" height="5.5" rx="1" />
    <rect x="7.6" y="2.4" width="2.4" height="7.6" rx="1" />
    <rect x="11.4" y="0" width="2.4" height="10" rx="1" opacity="0.35" />
  </svg>
);

const WIFI_ICON = (
  <svg width="9" height="7" viewBox="0 0 16 12" fill="none" aria-hidden="true">
    <path
      d="M1.4 4.2a10.5 10.5 0 0 1 13.2 0"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    <path
      d="M4 7a6.6 6.6 0 0 1 8 0"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    <path
      d="M6.6 9.6a2.7 2.7 0 0 1 2.8 0"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </svg>
);

const BATTERY_ICON = (
  <svg width="13" height="6" viewBox="0 0 25 12" fill="none" aria-hidden="true">
    <rect
      x="0.7"
      y="0.7"
      width="20"
      height="10.6"
      rx="3.2"
      stroke="currentColor"
      strokeWidth="1.3"
      opacity="0.4"
    />
    <rect x="2.6" y="2.6" width="13.5" height="6.8" rx="2" fill="currentColor" />
    <path d="M22.6 4.2v3.6a2 2 0 0 0 0-3.6Z" fill="currentColor" opacity="0.45" />
  </svg>
);

const NFC_ICON = (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M5.5 6.5a8 8 0 0 0 0 11" />
    <path d="M10 4a12.5 12.5 0 0 0 0 16" />
    <path d="M14.5 2a17 17 0 0 0 0 20" />
  </svg>
);

function UseCases() {
  const useCases = [
    {
      icon: ICONS.restaurante,
      category: "GASTRONOMÍA",
      title: "Restaurante",
      description:
        "Convertí cada mesa en un punto de contacto digital.",
      features: [
        "Menú digital",
        "WhatsApp",
        "Reseñas en Google",
        "Promociones"
      ],
      colors: {
        accent: "#f97316",
        accent2: "#ef4444"
      }
    },
    {
      icon: ICONS.barberia,
      category: "SERVICIOS",
      title: "Barbería",
      description:
        "Facilitá que tus clientes reserven y vuelvan a encontrarte.",
      features: [
        "Turnos",
        "WhatsApp",
        "Instagram",
        "Reseñas en Google"
      ],
      colors: {
        accent: "#0ea5e9",
        accent2: "#4f46e5"
      }
    },
    {
      icon: ICONS.hotel,
      category: "HOSPITALIDAD",
      title: "Hotel",
      description:
        "Toda la información que un huésped necesita, en un solo lugar.",
      features: [
        "Servicios",
        "WiFi",
        "Ubicación",
        "Contacto"
      ],
      colors: {
        accent: "#8b5cf6",
        accent2: "#d946ef"
      }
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
              style={{
                "--accent": useCase.colors.accent,
                "--accent-2": useCase.colors.accent2
              }}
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

                <span className="phone-tag">
                  {NFC_ICON}
                  NFC ACTIVO
                </span>

                <div className="phone">

                  <div className="phone__island" />

                  <div className="phone__screen">

                    <div className="phone__status">
                      <span>9:41</span>
                      <div className="phone__status-icons">
                        {SIGNAL_ICON}
                        {WIFI_ICON}
                        {BATTERY_ICON}
                      </div>
                    </div>

                    <div className="phone__appbar">
                      <span className="phone__brand">
                        <i />
                        Tu negocio
                      </span>

                      <span className="phone__menu">
                        <i />
                        <i />
                        <i />
                      </span>
                    </div>

                    <div className="phone__hero">
                      {useCase.icon}
                    </div>

                    <strong>{useCase.title}</strong>

                    <span className="phone__sub">
                      {useCase.category}
                    </span>

                    <div className="phone__buttons">

                      {useCase.features
                        .slice(0, 3)
                        .map((feature) => (
                          <span key={feature}>
                            {feature}
                          </span>
                        ))}

                    </div>

                    <div className="phone__home" />

                  </div>

                </div>

              </div>

              <div className="use-case__features">

                {useCase.features.map((feature) => (
                  <span key={feature}>
                    <i>✓</i>
                    {feature}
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
