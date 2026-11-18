import { useState } from "react";
import { Check, Send, Star } from "lucide-react";

import { MAX_RATING } from "../../lib/feedback";

function FeedbackForm({ title, onSubmit }) {
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (rating === 0) {
      setError("Elegí una puntuación de 1 a 5 estrellas.");
      return;
    }
    setError("");
    onSubmit({ name, rating, message });
    setSent(true);
    setName("");
    setRating(0);
    setMessage("");
  };

  if (sent) {
    return (
      <section className="biz-feedback biz-feedback--sent">
        <span className="biz-feedback__sent-icon">
          <Check size={20} />
        </span>
        <h2>¡Gracias por contarnos!</h2>
        <p>Tu experiencia quedó registrada para el negocio.</p>
        <button
          type="button"
          className="biz-feedback__submit"
          onClick={() => setSent(false)}
        >
          Dejar otra experiencia
        </button>
      </section>
    );
  }

  return (
    <section className="biz-feedback">
      <h2>{title}</h2>

      <form onSubmit={handleSubmit}>
        <div className="biz-feedback__stars" role="radiogroup" aria-label="Puntuación">
          {Array.from({ length: MAX_RATING }, (_, index) => {
            const value = index + 1;
            const active = value <= rating;
            return (
              <button
                key={value}
                type="button"
                className={active ? "is-active" : ""}
                onClick={() => {
                  setRating(value);
                  setError("");
                }}
                aria-label={`${value} estrellas`}
                aria-pressed={active}
              >
                <Star size={24} fill={active ? "currentColor" : "none"} />
              </button>
            );
          })}
        </div>

        <label>
          <span>Tu nombre (opcional)</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="¿Cómo te llamás?"
          />
        </label>

        <label>
          <span>Tu experiencia</span>
          <textarea
            rows={3}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Contanos qué te pareció..."
          />
        </label>

        {error && <p className="biz-feedback__error">{error}</p>}

        <button type="submit" className="biz-feedback__submit">
          <Send size={16} />
          Enviar experiencia
        </button>
      </form>
    </section>
  );
}

export default FeedbackForm;
