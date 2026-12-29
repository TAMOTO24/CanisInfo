import credits from "./breedPhotoCredits.json";

const aliases = {
  "siberian husky": "Husky",
  "english bulldog": "Bulldog",
};

export function getBreedPhoto(name) {
  const key = (name || "").trim().toLowerCase();
  const title = aliases[key] || Object.keys(credits).find((item) => item.toLowerCase() === key);
  return title ? credits[title] : null;
}
