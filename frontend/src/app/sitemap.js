import { getServerBreeds } from "@/lib/breedData";
import { breedSlug, siteUrl } from "@/lib/site";
import { connection } from "next/server";

export default async function sitemap() {
  await connection();
  const base = siteUrl();
  const breeds = await getServerBreeds();
  const paths = ["/", "/breeds", "/info", "/match", "/photo-credits",
    ...(breeds || []).map((breed) => breedSlug(breed.name)).filter(Boolean).map((slug) => `/breeds/${slug}`)];
  return [...new Set(paths)].map((path) => ({ url: `${base}${path}` }));
}
