import { useState } from "react";

// ============================================================
// NÚMERO DE WHATSAPP — reemplazar por el número real.
// Formato: código de país + número, sin espacios ni símbolos.
// Ejemplo Argentina: 5491122334455
// ============================================================
const WHATSAPP_NUMBER = "5491100000000";

const INITIAL_FORM = {
  name: "",
  business: "",
  phone: "",
  email: "",
  message: "",
};

function ContactForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [sending, setSending] = useState(false);

  const handleChange = (event) => {
    const { id, value } = event.target;
    setForm((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSending(true);

    const text = [
      "Hola, quiero información sobre NFC para mi negocio.",
      "",
      `Nombre: ${form.name}`,
      `Negocio: ${form.business}`,
      `WhatsApp: ${form.phone}`,
      form.email ? `Email: ${form.email}` : null,
      `Necesito: ${form.message}`,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;

    window.open(url, "_blank", "noopener,noreferrer");

    window.setTimeout(() => setSending(false), 2000);
  };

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
                <p>Diseñamos junto a vos la experiencia para tu negocio.</p>
              </div>

              <div>
                <span>✓</span>
                <p>Podés comenzar con un solo punto NFC.</p>
              </div>

            </div>

          </div>


          <form className="contact-form" onSubmit={handleSubmit}>

            <div className="form-group">

              <label htmlFor="name">
                Nombre
              </label>

              <input
                id="name"
                type="text"
                placeholder="Tu nombre"
                value={form.name}
                onChange={handleChange}
                required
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
                value={form.business}
                onChange={handleChange}
                required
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
                value={form.phone}
                onChange={handleChange}
                required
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
                value={form.email}
                onChange={handleChange}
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
                value={form.message}
                onChange={handleChange}
                required
              />

            </div>


            <button
              type="submit"
              className="contact-form__button"
            >
              {sending ? "Abriendo WhatsApp…" : "Quiero recibir información"}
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
