// ============================================================
// PRUEBA SOCIAL — datos de ejemplo, reemplazar por los reales.
// ============================================================
const METRICS = [
  { value: "+50", label: "negocios conectados" },
  { value: "+10.000", label: "toques NFC generados" },
  { value: "★ 5.0", label: "valoración de clientes" },
];

const TESTIMONIALS = [
  {
    quote:
      "Desde que ponemos el punto NFC en la mesa, los clientes dejan reseñas en Google sin que tengamos que pedirlas.",
    name: "Martina R.",
    role: "Cafetería La Ribera",
  },
  {
    quote:
      "Actualizo el menú desde el celular y queda al instante. Dejamos de imprimir cartas y ahorramos cada mes.",
    name: "Diego S.",
    role: "Restaurante El Fogón",
  },
  {
    quote:
      "Un solo toque y el cliente tiene WhatsApp, ubicación y redes. Nos cambió la forma de recibir consultas.",
    name: "Valeria P.",
    role: "Estudio Contable VP",
  },
];

function SocialProof() {
  return (
    <section className="social-proof" id="confianza">

      <div className="container">

        <div className="section-header">
          <span className="section-eyebrow">
            NEGOCIOS QUE YA CONECTAN
          </span>

          <h2>
            Prueba real,
            <span> no promesas.</span>
          </h2>
        </div>

        <div className="social-proof__metrics">

          {METRICS.map((metric) => (
            <div className="metric-card" key={metric.label}>
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}

        </div>

        <div className="social-proof__grid">

          {TESTIMONIALS.map((testimonial) => (
            <figure className="testimonial" key={testimonial.name}>

              <div className="testimonial__stars" aria-hidden="true">
                ★★★★★
              </div>

              <blockquote className="testimonial__quote">
                “{testimonial.quote}”
              </blockquote>

              <figcaption className="testimonial__author">
                <strong>{testimonial.name}</strong>
                <span>{testimonial.role}</span>
              </figcaption>

            </figure>
          ))}

        </div>

      </div>

    </section>
  );
}

export default SocialProof;
