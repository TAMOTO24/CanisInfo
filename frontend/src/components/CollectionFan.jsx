"use client";

import dynamic from "next/dynamic";
import { getBreedPhoto } from "./breedPhotos";
import { useVisualQuality } from "./useVisualQuality";
import Link from "next/link";

const FanGallery = dynamic(
  () => import("./reactdrops-extras/fan-gallery").then((module) => module.FanGallery),
  { ssr: false, loading: () => <p role="status">Loading gallery…</p> },
);

export default function CollectionFan({ breeds }) {
  const lite = useVisualQuality();
  const items = breeds.slice(0, 8).map((breed) => ({
    src: getBreedPhoto(breed.name)?.src || breed.image_url,
    alt: breed.name,
    href: `/breeds?breed=${encodeURIComponent(breed.name)}`,
  })).filter((item) => item.src);
  return (
    <div className="collection-fan">
      {lite ? <div className="collection-lite-gallery">
        {items.map((item) => <Link key={item.alt} href={item.href} prefetch={false}>
          <img src={item.src} alt="" loading="lazy" decoding="async" />{item.alt}
        </Link>)}
      </div> : <FanGallery items={items} entrance="stack" trigger="auto" cardWidth={140}
        aspectRatio={0.8} spacing={0.56} tilt={7} lift={18} speed={0.55}
        ariaLabel="Saved breed photo gallery" />}
      <p>Hover to explore. Select a photo to open its breed profile.
        {breeds.length > 8 && ` Showing 8 of ${breeds.length} saved breeds. Switch to Cards to see all.`}
      </p>
    </div>
  );
}
