import { ArrowRight, Sparkles } from "lucide-react";

function CTA() {
  return (
    <section className="lp-cta" id="contacto">
      <div className="lp-container">
        <div className="lp-cta__panel">
          <div className="lp-cta__glow" />

          <span className="lp-cta__eyebrow">
            <Sparkles size={15} />
            Empecemos
          </span>

          <h2>
            ¿Listo para conectar
            <span> tu negocio?</span>
          </h2>

          <p>
            Contanos qué necesitás y diseñamos juntos una experiencia de toque + web con la
            identidad de tu negocio.
          </p>

          <a href="#contacto-form" className="lp-btn lp-btn--light lp-btn--lg">
            Quiero mi detoque
            <ArrowRight size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}

export default CTA;
