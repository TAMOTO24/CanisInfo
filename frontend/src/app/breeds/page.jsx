import { connection } from "next/server";
import { getServerBreeds } from "@/lib/breedData";
import BreedsClient from "./BreedsClient";
import { pageSeo } from "@/lib/site";

export const metadata = pageSeo("Dog Breeds",
  "Browse dog breed profiles by category, origin, temperament and life span. Discover the breeds in the CanisInfo guide.", "/breeds");

export default async function BreedsPage() {
  await connection();
  const breeds = await getServerBreeds();
  return <BreedsClient initialBreeds={breeds} />;
}
