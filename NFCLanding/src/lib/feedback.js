export const MAX_RATING = 5;

export function clampRating(value) {
  const rating = Math.round(Number(value) || 0);
  return Math.min(MAX_RATING, Math.max(1, rating));
}

export function averageRating(feedback) {
  if (!feedback || feedback.length === 0) return 0;
  const total = feedback.reduce(
    (sum, item) => sum + clampRating(item.rating),
    0
  );
  return total / feedback.length;
}

export function feedbackPrompt(business) {
  return (
    business?.feedbackTitle ||
    `Contanos tu experiencia en ${business?.name || "el negocio"}`
  );
}
