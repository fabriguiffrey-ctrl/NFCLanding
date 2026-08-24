function Hero() {
  return (
    <section className="hero">
      <div className="container hero__container">

        <div className="hero__content">

          <span className="hero__eyebrow">
            NFC + QR PARA TU NEGOCIO
          </span>

          <h1>
            Tu negocio,
            <span> a un toque de distancia.</span>
          </h1>

          <p>
            Conectá a tus clientes con tu información, redes,
            promociones y servicios mediante una experiencia
            digital simple, rápida y personalizada.
          </p>

          <div className="hero__actions">
            <a href="#contacto" className="button button--primary">
              Quiero mi solución NFC
            </a>

            <a href="#como-funciona" className="button button--secondary">
              Ver cómo funciona
            </a>
          </div>

          <div className="hero__trust">
            <span>✓ Sin app</span>
            <span>✓ NFC + QR</span>
            <span>✓ Personalizable</span>
          </div>

        </div>

        <div className="hero__visual">

          <div className="nfc-card">

            <div className="nfc-card__top">
              <span>NFC</span>
              <span>◉</span>
            </div>

            <div className="nfc-card__content">
              <span className="nfc-card__icon">⌁</span>

              <h2>
                Acercá tu celular
              </h2>

              <p>
                Descubrí nuestro negocio
              </p>

              <div className="nfc-card__qr">
                QR
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

export default Hero;