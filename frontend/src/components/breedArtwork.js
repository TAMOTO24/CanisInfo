const illustratedBreeds = {
  "german shepherd": 3,
  "golden retriever": 4,
  "labrador retriever": 5,
  "husky": 2,
  "siberian husky": 2,
  "bulldog": 15,
  "english bulldog": 15,
  "beagle": 10,
  "border collie": 7,
  "pomeranian": 29,
};

export function breedIllustration(name) {
  const key = (name || "").trim().toLowerCase();
  if (key === "jack russell terrier" || key === "jack russell") return "/IMG/breed-pins/jack-russell.svg";
  const number = illustratedBreeds[key];
  return number ? `/IMG/running-dogs/dog-${String(number).padStart(2, "0")}.webp` : null;
}
