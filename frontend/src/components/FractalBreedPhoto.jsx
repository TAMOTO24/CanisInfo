"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { BreedImage } from "./DogList";
import { getBreedPhoto } from "./breedPhotos";

const FractalGlass = dynamic(
  () => import("./reactdrops-extras/fractal-glass").then((module) => module.FractalGlass),
  { ssr: false },
);

export default function FractalBreedPhoto({ breed }) {
  const [reducedMotion, setReducedMotion] = useState(true);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  const photo = getBreedPhoto(breed.name);
  if (!photo) return <BreedImage src={breed.image_url} name={breed.name} />;
  return (
    <FractalGlass src={photo.src} alt={breed.name} height="100%" borderRadius={11}
      hoverAnimation="circle" hoverRadius={70} coverage={1} distortion={12}
      blur={7} animateEntrance={!reducedMotion} disabled={reducedMotion} maxPixels={180000} />
  );
}
