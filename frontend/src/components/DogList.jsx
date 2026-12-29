"use client";
import { useState } from "react";
import { breedKey } from "./breedPreferences";
import { breedIllustration } from "./breedArtwork";
import { getBreedPhoto } from "./breedPhotos";

export function BreedImage({ src, name }) {
  const [failed, setFailed] = useState(false);
  const photo = getBreedPhoto(name)?.src || src;
  const fallback = !photo || failed;
  const fallbackSrc = breedIllustration(name) || "/IMG/4.png";
  return (
    <img
      src={fallback ? fallbackSrc : photo}
      className={fallback ? "breed-image-illustration" : undefined}
      alt={fallback ? `Illustration for ${name || "dog breed"}` : name || "Dog breed"}
      onError={() => setFailed(true)}
    />
  );
}

export default function DogList({ breeds, listType, onSelect, favorites, onToggleFavorite }) {
  if (!breeds.length)
    return (
      <div className="breed-message">
        <span aria-hidden="true">🐾</span>
        <p>No breeds found. Try another search or category.</p>
      </div>
    );

  return (
    <div
      className={`breed-cards ${listType === "row" ? "breed-cards-row" : ""}`}
    >
      {breeds.map((dog, index) => (
        <div className="breed-card-wrap" key={breedKey(dog) || index}>
          <button
            type="button"
            className="breed-card"
            onClick={() => onSelect(dog)}
            aria-label={`View details for ${dog.name}`}
          >
            <div className="breed-photo">
              <BreedImage src={dog.image_url} name={dog.name} />
            </div>
            <div className="breed-card-body">
              {dog.category && <span className="breed-tag">{dog.category}</span>}
              <h3>{dog.name}</h3>
              <div className="breed-facts">
                {dog.origin && <span><b>Origin</b> {dog.origin}</span>}
                {dog.life_span && <span><b>Life span</b> {dog.life_span}</span>}
              </div>
              <span className="breed-card-link">
                View breed <span aria-hidden="true">→</span>
              </span>
            </div>
          </button>
          <button type="button" className="favorite-button"
            aria-label={`${favorites.includes(breedKey(dog)) ? "Remove" : "Add"} ${dog.name} ${favorites.includes(breedKey(dog)) ? "from" : "to"} favorites`}
            aria-pressed={favorites.includes(breedKey(dog))}
            onClick={() => onToggleFavorite(breedKey(dog))}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 20S3 14.5 3 8.5C3 4 8.5 2.5 12 7c3.5-4.5 9-3 9 1.5C21 14.5 12 20 12 20Z" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
