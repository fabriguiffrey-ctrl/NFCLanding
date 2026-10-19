const FAQ_ITEMS = [
  {
    question: "¿Funciona en cualquier celular?",
    answer:
      "Sí. Todos los smartphones modernos leen NFC y, si el equipo no lo tiene, el punto incluye un QR que abre la misma experiencia con la cámara.",
  },
  {
    question: "¿Mi cliente necesita instalar una app?",
    answer:
      "No. Al acercar el celular o escanear el QR, la información se abre directo en el navegador. Sin apps, sin registros y sin instalar nada.",
  },
  {
    question: "¿Qué pasa si el celular no tiene NFC?",
    answer:
      "Cada dispositivo lleva NFC y QR juntos. El cliente simplemente escanea el código con la cámara y llega al mismo lugar.",
  },
  {
    question: "¿Puedo cambiar la información después?",
    answer:
      "Sí. La página digital es editable en cualquier momento: promociones, menú, horarios o redes. Los cambios se reflejan al instante, sin cambiar la tarjeta.",
  },
  {
    question: "¿Cuánto tarda la implementación?",
    answer:
      "En la mayoría de los negocios, entre 48 y 72 horas desde que definimos juntos el contenido. Vos nos pasás la información, nosotros armamos todo.",
  },
  {
    question: "¿El QR también funciona por separado?",
    answer:
      "Sí. Podés usarlo en menús impresos, cartelería o vidrieras: lleva a la misma experiencia digital que el punto NFC.",
  },
];

function FAQ() {
  return (
    <section className="faq" id="faq">

      <div className="container">

        <div className="section-header">
          <span className="section-eyebrow">
            PREGUNTAS FRECUENTES
          </span>

          <h2>
            Lo que todos
            <span> preguntan.</span>
          </h2>
        </div>

        <div className="faq__list">

          {FAQ_ITEMS.map((item) => (
            <details className="faq__item" key={item.question}>
              <summary className="faq__question">
                {item.question}
              </summary>
              <p className="faq__answer">
                {item.answer}
              </p>
            </details>
          ))}

        </div>

      </div>

    </section>
  );
}

export default FAQ;
