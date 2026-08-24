function HowItWorks() {
  const steps = [
    {
      number: "01",
      icon: "📱",
      title: "Acercá",
      text: "El cliente acerca su celular al dispositivo NFC."
    },
    {
      number: "02",
      icon: "⚡",
      title: "Accedé",
      text: "La tecnología NFC abre automáticamente la experiencia digital."
    },
    {
      number: "03",
      icon: "🌐",
      title: "Explorá",
      text: "El cliente encuentra toda la información de tu negocio en un solo lugar."
    },
    {
      number: "04",
      icon: "🎯",
      title: "Interactuá",
      text: "Puede contactar, reservar, comprar, seguirte o dejar una reseña."
    }
  ];

  return (
    <section className="how-it-works" id="como-funciona">
      <div className="container">

        <div className="section-header">
          <span className="section-eyebrow">
            CÓMO FUNCIONA
          </span>

          <h2>
            Del mundo físico
            <span> al digital.</span>
          </h2>

          <p>
            Una experiencia simple para vos y todavía más simple
            para tus clientes.
          </p>
        </div>

        <div className="steps">

          {steps.map((step) => (
            <article className="step" key={step.number}>

              <div className="step__number">
                {step.number}
              </div>

              <div className="step__icon">
                {step.icon}
              </div>

              <h3>{step.title}</h3>

              <p>{step.text}</p>

            </article>
          ))}

        </div>

      </div>
    </section>
  );
}

export default HowItWorks;