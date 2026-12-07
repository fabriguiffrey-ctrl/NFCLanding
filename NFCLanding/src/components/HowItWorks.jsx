import { Globe2, MousePointerClick, Smartphone, Zap } from "lucide-react";

function HowItWorks() {
  const steps = [
    {
      number: "01",
      icon: Smartphone,
      title: "Acercá",
      text: "El cliente acerca su celular al punto detoque.",
    },
    {
      number: "02",
      icon: Zap,
      title: "Accedé",
      text: "La tecnología de toque abre la experiencia al instante.",
    },
    {
      number: "03",
      icon: Globe2,
      title: "Explorá",
      text: "Encuentra toda la información del negocio en un lugar.",
    },
    {
      number: "04",
      icon: MousePointerClick,
      title: "Interactuá",
      text: "Contacta, reserva, compra, sigue o deja una reseña.",
    },
  ];

  return (
    <section className="lp-section lp-how" id="como-funciona">
      <div className="lp-container">
        <div className="lp-section-head">
          <span className="lp-eyebrow">Cómo funciona</span>
          <h2>
            Del mundo físico
            <span> al digital.</span>
          </h2>
          <p>
            Una experiencia simple para vos y todavía más simple para tus
            clientes.
          </p>
        </div>

        <div className="lp-steps">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <article className="lp-step" key={step.number}>
                <div className="lp-step__top">
                  <span className="lp-step__icon">
                    <Icon size={20} />
                  </span>
                  <span className="lp-step__number">{step.number}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
