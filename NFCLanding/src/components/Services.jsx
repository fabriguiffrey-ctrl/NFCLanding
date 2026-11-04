import {
  BarChart3,
  Gift,
  Globe2,
  MessageCircle,
  Star,
  UtensilsCrossed,
} from "lucide-react";

function Services() {
  const services = [
    {
      icon: Star,
      tone: "amber",
      title: "Reputación",
      description:
        "Facilitá que tus clientes compartan su experiencia y dejen una reseña en Google.",
      tag: "Ideal para",
      target: "Restaurantes · Hoteles · Comercios",
    },
    {
      icon: UtensilsCrossed,
      tone: "coral",
      title: "Menú & catálogo",
      description:
        "Mostrá tus productos y servicios desde cualquier celular, sin necesidad de imprimir.",
      tag: "Ideal para",
      target: "Restaurantes · Cafeterías · Comercios",
    },
    {
      icon: MessageCircle,
      tone: "teal",
      title: "Contacto",
      description:
        "Reuní WhatsApp, teléfono, redes sociales y ubicación en un solo lugar.",
      tag: "Ideal para",
      target: "Todo tipo de negocio",
    },
    {
      icon: Gift,
      tone: "pink",
      title: "Promociones",
      description:
        "Convertí el punto de contacto en una puerta de entrada para campañas y beneficios.",
      tag: "Ideal para",
      target: "Comercios · Gastronomía · Servicios",
    },
    {
      icon: Globe2,
      tone: "blue",
      title: "Página web",
      description:
        "Una landing personalizada para presentar tu negocio y facilitar el contacto.",
      tag: "Ideal para",
      target: "Emprendedores · PyMEs · Profesionales",
    },
    {
      icon: BarChart3,
      tone: "violet",
      title: "Estadísticas",
      description:
        "Conocé cómo interactúan tus clientes con tus puntos digitales.",
      tag: "Disponible en",
      target: "Planes Pro y Business",
    },
  ];

  return (
    <section className="lp-section lp-services" id="servicios">
      <div className="lp-container">
        <div className="lp-section-head">
          <span className="lp-eyebrow">Soluciones digitales</span>
          <h2>
            Un solo punto.
            <span> Muchas posibilidades.</span>
          </h2>
          <p>
            Elegí qué querés ofrecerle a tus clientes y nosotros nos encargamos
            de construir la experiencia digital.
          </p>
        </div>

        <div className="lp-services__grid">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <article className="lp-service" key={service.title}>
                <span
                  className={`lp-service__icon lp-service__icon--${service.tone}`}
                >
                  <Icon size={21} />
                </span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <div className="lp-service__meta">
                  <span>{service.tag}</span>
                  <strong>{service.target}</strong>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Services;
