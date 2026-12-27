"use client";
import { useState } from "react";

export function BreedImage({ src, name }) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      src={!src || failed ? "/IMG/Image_not_available.png" : src}
      alt={name || "Dog breed"}
      onError={() => setFailed(true)}
    />
  );
}

export default function DogList({ breeds, listType, onSelect }) {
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
        <button
          type="button"
          className="breed-card"
          key={dog._id || `${dog.name}-${index}`}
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
              {dog.origin && (
                <span>
                  <b>Origin</b> {dog.origin}
                </span>
              )}
              {dog.life_span && (
                <span>
                  <b>Life span</b> {dog.life_span}
                </span>
              )}
            </div>
            <span className="breed-card-link">
              View breed <span aria-hidden="true">→</span>
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}
