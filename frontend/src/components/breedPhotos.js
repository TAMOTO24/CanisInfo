// Breed images and attribution come from the API's MongoDB records.
export function getBreedPhoto(breed) {
  if (!breed?.image_url) return null;
  const credit = breed.image_credit || {};
  return {
    src: breed.image_url,
    author: credit.author,
    source: credit.source_url,
    license: credit.license,
    licenseUrl: credit.license_url?.replace(/^http:/, "https:"),
  };
}
