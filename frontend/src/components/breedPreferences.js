export function breedKey(breed) {
  return String(breed._id || breed.name || "").trim().toLowerCase();
}

export const favoritesStorageKey = "canisinfo.favorite-breeds";
