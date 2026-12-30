// Convert the catalog's 1–5 trait scales to the quiz's 1–3 scale.
function scale(value) {
  return Number.isFinite(value) && value >= 1 && value <= 5
    ? (value + 1) / 2 : null;
}

function profileFor(breed) {
  const weights = [breed.weight_kg?.male, breed.weight_kg?.female]
    .filter(Boolean).flatMap((range) => [range.min, range.max]).filter(Number.isFinite);
  const weight = weights.length ? weights.reduce((sum, value) => sum + value, 0) / weights.length : null;
  return [scale(breed.traits?.energy), weight == null ? null : weight < 10 ? 1 : weight < 25 ? 2 : 3,
    scale(breed.traits?.grooming), scale(breed.traits?.good_with_strangers)];
}

export const questions = [
  {
    title: "How active is your day?",
    description: "Think about the exercise and play you can offer regularly.",
    options: [["Relaxed walks", 1], ["Daily walks and play", 2], ["Long walks and training", 3], ["No preference", null]],
  },
  {
    title: "What size dog feels right?",
    description: "Consider the space and handling you are comfortable with.",
    options: [["Small", 1], ["Medium", 2], ["Large", 3], ["No preference", null]],
  },
  {
    title: "How much grooming suits you?",
    description: "Coats need different amounts of brushing and maintenance.",
    options: [["Minimal upkeep", 1], ["Regular brushing", 2], ["Frequent grooming", 3], ["No preference", null]],
  },
  {
    title: "What personality do you enjoy?",
    description: "Choose the general social style you prefer.",
    options: [["More reserved", 1], ["A balanced companion", 2], ["Very outgoing", 3], ["No preference", null]],
  },
];

export function rankBreeds(breeds, answers) {
  const preferences = questions.map((question, index) => question.options[answers[index]]?.[1]);
  return breeds.flatMap((breed) => {
    const profile = profileFor(breed);
    if (profile.every((value) => value == null)) return [];
    const compared = preferences.flatMap((value, index) =>
      value == null ? [] : [profile[index] == null ? 1 : Math.abs(value - profile[index]) / 2]);
    const distance = compared.reduce((sum, value) => sum + value, 0);
    return [{ breed, score: compared.length ? Math.round(100 * (1 - distance / compared.length)) : null }];
  }).sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || a.breed.name.localeCompare(b.breed.name));
}
