import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

function ContactForm() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <section className="lp-section lp-contact" id="contacto-form">
      <div className="lp-container">
        <div className="lp-contact__grid">
          <div className="lp-contact__info">
            <span className="lp-eyebrow">Hablemos</span>
            <h2>
              Contanos sobre
              <span> tu negocio.</span>
            </h2>
            <p>
              No necesitás saber de tecnología de toque ni de tecnología. Contanos qué querés
              conseguir y nosotros te ayudamos a encontrar la solución a medida.
            </p>

            <ul className="lp-contact__benefits">
              <li>
                <Check size={15} />
                Te asesoramos sin compromiso.
              </li>
              <li>
                <Check size={15} />
                Diseñamos con vos la experiencia para tu negocio.
              </li>
              <li>
                <Check size={15} />
                Podés comenzar con un solo punto.
              </li>
            </ul>
          </div>

          <form className="lp-form" onSubmit={handleSubmit}>
            <div className="lp-form__row">
              <label>
                <span>Nombre</span>
                <input type="text" placeholder="Tu nombre" required />
              </label>

              <label>
                <span>Negocio</span>
                <input type="text" placeholder="Nombre de tu negocio" required />
              </label>
            </div>

            <div className="lp-form__row">
              <label>
                <span>WhatsApp</span>
                <input type="tel" placeholder="Tu número de WhatsApp" />
              </label>

              <label>
                <span>Email</span>
                <input type="email" placeholder="tu@email.com" required />
              </label>
            </div>

            <label>
              <span>¿Qué necesitás?</span>
              <textarea
                rows="4"
                placeholder="Contanos brevemente qué te gustaría hacer..."
              />
            </label>

            <button type="submit" className="lp-btn lp-btn--primary lp-form__button">
              {sent ? "Mensaje enviado" : "Quiero recibir información"}
              {sent ? <Check size={18} /> : <ArrowRight size={18} />}
            </button>

            <small className="lp-form__note">
              {sent
                ? "Gracias. Te contactaremos para conocer mejor tu proyecto."
                : "Te contactaremos para conocer mejor tu proyecto."}
            </small>
          </form>
        </div>
      </div>
    </section>
  );
}

export default ContactForm;
