import "server-only";
import { cache } from "react";
import { breedSlug, publicApiUrl } from "./site";

export const getServerBreeds = cache(async () => {
  const api = (process.env.CANISINFO_API_URL || publicApiUrl()).replace(/\/+$/, "");
  try {
    const response = await fetch(`${api}/breeds`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return Array.isArray(data) ? data : null;
  } catch { return null; }
});

export async function getServerBreed(slug) {
  const breeds = await getServerBreeds();
  return breeds?.find((breed) => breedSlug(breed.name) === slug) || null;
}
