"use client";

import HomeDogs from "@/components/HomeDogs";
import Link from "next/link";
import CartoonBackdrop from "@/components/CartoonBackdrop";
import ChromaticButton from "@/components/AdaptiveChromaticButton";
import PinDisplay from "@/components/PinDisplay";
import { useVisualQuality } from "@/components/useVisualQuality";
import useBreedLibrary from "@/components/useBreedLibrary";

export default function Home() {
  const lite = useVisualQuality();
  const { breeds, status } = useBreedLibrary();
  const featured = breeds.find((breed) => breed.name === "Golden Retriever" && breed.pin_image_url)
    || breeds.find((breed) => breed.pin_image_url);
  const quickBreeds = ["Husky", "Beagle", "Golden Retriever"]
    .map((name) => breeds.find((breed) => breed.name === name)).filter(Boolean);
  return (
    <div className="home-page">
      <CartoonBackdrop className="home-backdrop" />
      <HomeDogs breeds={breeds.filter((breed) => breed.pin_image_url?.startsWith("data:"))} />
      <section className="home-content" aria-labelledby="home-title">
        <div className="home-intro">
          <span className="home-kicker">
            <span aria-hidden="true">🐾</span> Dog breed guide
          </span>
          <h1 id="home-title">
            Explore <span>Dog Breeds</span>
          </h1>
          <p>
            Discover breeds, their personalities, and what makes each dog
            special.
          </p>
          <form className="home-search" action="/breeds" method="get">
            <input
              name="search"
              placeholder="Search dog breeds…"
              aria-label="Search dog breeds"
            />
            <ChromaticButton
              type="submit"
              aria-label="Search breeds"
              color="#a95b2e"
              colorMode="fixed"
              speed={0.45}
              intensity={1.15}
              grain={0.06}
              borderRadius={28}
              hoverEffect="brighten"
              entrance="none"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="10.5" cy="10.5" r="6.5" />
                <path d="m16 16 5 5" />
              </svg>
              <span>Search</span>
            </ChromaticButton>
          </form>
          <div className="home-discover">
            <Link href="/breeds?surprise=1" className="surprise-link">
              <span aria-hidden="true">✦</span> Surprise me
            </Link>
            <div className="quick-breeds" aria-label="Popular breed searches">
              <span>Try</span>
              {quickBreeds.map((breed) => (
                <Link key={breed._id} href={`/breeds?search=${encodeURIComponent(breed.name)}`}>
                  {breed.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <div className="home-art">
          <span
            className="home-art-spark home-art-spark-one"
            aria-hidden="true"
          >
            ✦
          </span>
          <span
            className="home-art-spark home-art-spark-two"
            aria-hidden="true"
          >
            ✧
          </span>
          <span className="home-art-paw" aria-hidden="true">
            🐾
          </span>
          <PinDisplay source={featured?.pin_image_url} loading={status === "loading"}
            alt={`${featured?.name || "Dog"} enamel pin`}
            className="home-enamel-badge"
            style={{ width: "140%", maxWidth: "none", aspectRatio: "4 / 5" }}
          />
          {featured && <span className="pin-hint" aria-hidden="true">{lite ? "Tap pin to enable 3D" : "↔ Drag to spin"}</span>}
        </div>
      </section>
    </div>
  );
}
