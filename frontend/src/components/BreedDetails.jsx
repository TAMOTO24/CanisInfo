"use client";
import { useEffect, useRef, useState } from "react";
import { BreedImage } from "./DogList";
import BreedArticleBuddy from "./BreedArticleBuddy";
import dynamic from "next/dynamic";
import { getBreedPhoto } from "./breedPhotos";
import Link from "next/link";
import { breedSlug } from "@/lib/site";

const BreedPinViewer = dynamic(() => import("./BreedPinViewer"), {
  ssr: false, loading: () => <div className="pin-viewer"><p role="status">Preparing enamel pin…</p></div>,
});

export default function BreedDetails({ breed, onClose, initialPinView = false }) {
  const dialogRef = useRef(null);
  const headerRef = useRef(null);
  const factsRef = useRef(null);
  const aboutRef = useRef(null);
  const [activeSection, setActiveSection] = useState("overview");
  const [pinView, setPinView] = useState(initialPinView);
  const pinTriggerRef = useRef(null);
  const photoCredit = getBreedPhoto(breed.name);

  const returnToProfile = () => {
    setPinView(false);
    requestAnimationFrame(() => pinTriggerRef.current?.focus());
  };
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  const updateSection = (event) => {
    const scroller = event.currentTarget;
    if (scroller.scrollTop < 8) {
      setActiveSection("overview");
      return;
    }
    const headerBottom = headerRef.current.getBoundingClientRect().bottom + 24;
    const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
    setActiveSection(aboutRef.current && (aboutRef.current.getBoundingClientRect().top <= headerBottom || atBottom)
      ? "about" : "facts");
  };

  const goToSection = (section, key) => {
    const dialog = dialogRef.current;
    const scroller = dialog.querySelector(".breed-dialog-inner");
    setActiveSection(key);
    if (!section) {
      scroller.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const offset =
      section.getBoundingClientRect().top -
      dialog.querySelector(".breed-dialog-inner").getBoundingClientRect().top;
    scroller.scrollBy({
      top: offset - headerRef.current.offsetHeight - 12,
      behavior: "instant",
    });
  };

  return (
    <dialog
      ref={dialogRef}
      className={`breed-dialog ${pinView ? "pin-view-dialog" : ""}`}
      onClose={onClose}
      onCancel={(event) => {
        if (pinView) {
          event.preventDefault();
          returnToProfile();
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby="breed-detail-title"
    >
      {pinView ? (
        <BreedPinViewer breed={breed} onBack={returnToProfile} onClose={onClose} />
      ) : <>
      <div className="breed-dialog-inner" onScroll={updateSection}>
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
            <button type="button" aria-current={activeSection === "overview" ? "true" : undefined}
              onClick={() => goToSection(null, "overview")}>
              Overview
            </button>
            <button type="button" aria-current={activeSection === "facts" ? "true" : undefined}
              onClick={() => goToSection(factsRef.current, "facts")}>
              Breed facts
            </button>
            {breed.description && (
              <button
                type="button"
                aria-current={activeSection === "about" ? "true" : undefined}
                onClick={() => goToSection(aboutRef.current, "about")}
              >
                About this breed
              </button>
            )}
          </nav>
        </header>
        <div className="detail-photo">
          <button ref={pinTriggerRef} type="button" className="view-pin-button" onClick={() => setPinView(true)}>
            <span aria-hidden="true">✦</span> View 2D pin
          </button>
          <BreedImage
            key={breed.image_url}
            src={breed.image_url}
            name={breed.name}
          />
        </div>
        {photoCredit && (
          <p className="detail-photo-credit">
            Photo by {photoCredit.author} · <a href={photoCredit.source} target="_blank" rel="noopener noreferrer">Wikimedia Commons</a>
            {" · "}{photoCredit.licenseUrl
              ? <a href={photoCredit.licenseUrl.replace(/^http:/, "https:")} target="_blank" rel="noopener noreferrer">{photoCredit.license}</a>
              : photoCredit.license} · Resized
          </p>
        )}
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
          <Link className="profile-permalink" href={`/breeds/${breedSlug(breed.name)}`}>Open full breed page →</Link>
        </div>
      </div>
      <BreedArticleBuddy key={breed.name} name={breed.name} />
      </>}
    </dialog>
  );
}
