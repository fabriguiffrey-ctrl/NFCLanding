function ContactForm() {
  return (
    <section className="contact" id="contacto-form">

      <div className="container">

        <div className="contact__grid">

          <div className="contact__info">

            <span className="section-eyebrow">
              HABLEMOS
            </span>

            <h2>
              Contanos sobre
              <span> tu negocio.</span>
            </h2>

            <p>
              No necesitás saber de NFC ni de tecnología.
              Contanos qué querés conseguir y nosotros te
              ayudamos a encontrar la solución adecuada.
            </p>

            <div className="contact__benefits">

              <div>
                <span>✓</span>
                <p>Te asesoramos sin compromiso.</p>
              </div>

              <div>
                <span>✓</span>
                <p>Diseñamos la experiencia para tu negocio.</p>
              </div>

              <div>
                <span>✓</span>
                <p>Podés comenzar con un solo punto NFC.</p>
              </div>

            </div>

          </div>


          <form className="contact-form">

            <div className="form-group">

              <label htmlFor="name">
                Nombre
              </label>

              <input
                id="name"
                type="text"
                placeholder="Tu nombre"
              />

            </div>


            <div className="form-group">

              <label htmlFor="business">
                Negocio
              </label>

              <input
                id="business"
                type="text"
                placeholder="Nombre de tu negocio"
              />

            </div>


            <div className="form-group">

              <label htmlFor="phone">
                WhatsApp
              </label>

              <input
                id="phone"
                type="tel"
                placeholder="Tu número de WhatsApp"
              />

            </div>


            <div className="form-group">

              <label htmlFor="email">
                Email
              </label>

              <input
                id="email"
                type="email"
                placeholder="tu@email.com"
              />

            </div>


            <div className="form-group">

              <label htmlFor="message">
                ¿Qué necesitás?
              </label>

              <textarea
                id="message"
                rows="4"
                placeholder="Contanos brevemente qué te gustaría hacer..."
              />

            </div>


            <button
              type="submit"
              className="contact-form__button"
            >
              Quiero recibir información
              <span>→</span>
            </button>

            <small className="contact-form__note">
              Te contactaremos para conocer mejor tu proyecto.
            </small>

          </form>

        </div>

      </div>

    </section>
  );
}

export default ContactForm;