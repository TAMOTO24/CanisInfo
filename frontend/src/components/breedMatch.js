// General breed tendencies for a light-hearted introduction. Individual dogs vary.
const traits = {
  "german shepherd": [3, 3, 2, 2],
  "golden retriever": [3, 3, 3, 3],
  "husky": [3, 3, 3, 3],
  "bulldog": [1, 2, 2, 3],
  "beagle": [2, 2, 1, 3],
  "jack russell terrier": [3, 1, 1, 2],
  "pomeranian": [2, 1, 3, 2],
  "border collie": [3, 2, 2, 2],
};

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
  const total = preferences.filter((value) => value != null).length;
  return breeds.flatMap((breed) => {
    const profile = traits[(breed.name || "").trim().toLowerCase()];
    if (!profile) return [];
    const distance = preferences.reduce((sum, value, index) =>
      value == null ? sum : sum + Math.abs(value - profile[index]), 0);
    return [{ breed, score: total ? Math.round(100 * (1 - distance / (total * 2))) : null }];
  }).sort((a, b) => (b.score ?? 0) - (a.score ?? 0) || a.breed.name.localeCompare(b.breed.name));
}
