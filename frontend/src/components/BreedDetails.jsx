"use client";
import { useEffect, useRef } from "react";
import { BreedImage } from "./DogList";
import BreedArticleBuddy from "./BreedArticleBuddy";

export default function BreedDetails({ breed, onClose }) {
  const dialogRef = useRef(null);
  const headerRef = useRef(null);
  const factsRef = useRef(null);
  const aboutRef = useRef(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  const goToSection = (section) => {
    const dialog = dialogRef.current;
    const offset =
      section.getBoundingClientRect().top -
      dialog.querySelector(".breed-dialog-inner").getBoundingClientRect().top;
    dialog.querySelector(".breed-dialog-inner").scrollBy({
      top: offset - headerRef.current.offsetHeight - 12,
      behavior: "instant",
    });
  };

  return (
    <dialog
      ref={dialogRef}
      className="breed-dialog"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby="breed-detail-title"
    >
      <div className="breed-dialog-inner">
        <header className="detail-header" ref={headerRef}>
          <div>
            <span className="breeds-eyebrow">🐾 BREED PROFILE</span>
            <h2 id="breed-detail-title">{breed.name}</h2>
          </div>
          <button
            className="dialog-close"
            type="button"
            onClick={onClose}
            aria-label="Close breed details"
          >
            ×
          </button>
          <nav className="detail-nav" aria-label="Profile sections">
            <button type="button" onClick={() => goToSection(factsRef.current)}>
              Breed facts
            </button>
            {breed.description && (
              <button
                type="button"
                onClick={() => goToSection(aboutRef.current)}
              >
                About this breed
              </button>
            )}
          </nav>
        </header>
        <div className="detail-photo">
          <BreedImage
            key={breed.image_url}
            src={breed.image_url}
            name={breed.name}
          />
        </div>
        <div className="detail-content">
          <section ref={factsRef}>
            <h3>Breed facts</h3>
            <dl className="detail-facts">
              {[
                ["Category", breed.category],
                ["Origin", breed.origin],
                ["Life span", breed.life_span],
                ["Temperament", breed.temperament],
              ]
                .filter(([, value]) => value)
                .map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
            </dl>
          </section>
          {breed.description && (
            <section className="detail-description" ref={aboutRef}>
              <h3>About this breed</h3>
              <p>{breed.description}</p>
            </section>
          )}
        </div>
      </div>
      <BreedArticleBuddy key={breed.name} name={breed.name} />
    </dialog>
  );
}
