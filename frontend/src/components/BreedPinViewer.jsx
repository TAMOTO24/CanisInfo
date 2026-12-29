"use client";

import { useState } from "react";
import { breedIllustration } from "./breedArtwork";
import { getBreedPhoto } from "./breedPhotos";
import { EnamelBadge } from "./enamel-badge";

const initialView = { tilt: -3.5, yaw: 9.43, rotation: 0 };
const badgeStyle = { width: "100%", maxWidth: "none", aspectRatio: "4 / 5" };

export default function BreedPinViewer({ breed, onBack, onClose }) {
  const illustration = breedIllustration(breed.name);
  const [failedSource, setFailedSource] = useState(null);
  const [view, setView] = useState(initialView);
  const [resetKey, setResetKey] = useState(0);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const photoSource = getBreedPhoto(breed.name)?.src || breed.image_url;
  const art = illustration && illustration !== failedSource ? illustration : null;
  const photo = !art && photoSource && photoSource !== failedSource;
  const source = art || (photo ? photoSource : "/IMG/4.png");

  const onKeyDown = (event) => {
    if (!ready) return;
    const steps = { ArrowLeft: [0, -15], ArrowRight: [0, 15], ArrowUp: [15, 0], ArrowDown: [-15, 0] };
    if (!steps[event.key]) return;
    event.preventDefault();
    const [tilt, yaw] = steps[event.key];
    setView((previous) => ({ ...previous, tilt: previous.tilt + tilt, yaw: previous.yaw + yaw }));
  };
  const resetView = () => {
    setView(initialView);
    setReady(false);
    setResetKey((key) => key + 1);
  };
  const handleLogoError = () => {
    setReady(false);
    if (source === "/IMG/4.png") setLoadError(true);
    else setFailedSource(source);
  };
  const retry = () => {
    setFailedSource(null);
    setLoadError(false);
    resetView();
  };

  return (
    <div className="pin-viewer">
      <button type="button" className="pin-view-close" onClick={onClose} aria-label="Close pin viewer" autoFocus>×</button>
      <button type="button" className="pin-view-back" onClick={onBack}>← Back to profile</button>
      <div className="pin-view-heading">
        <span>🐾 CANISINFO PIN COLLECTION</span>
        <h2 id="breed-detail-title">{breed.name}</h2>
      </div>
      <div className="pin-stage" data-ready={ready} aria-busy={!ready && !loadError}
        tabIndex={ready ? 0 : -1} role="group"
        aria-label="Rotate the pin. Drag or use arrow keys."
        onKeyDown={onKeyDown}>
        {!ready && !loadError && (
          <div className="pin-loader" role="status">
            <div className="pin-loader-ring" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="currentColor">
                <ellipse cx="11" cy="19" rx="4.5" ry="6" transform="rotate(-25 11 19)" />
                <ellipse cx="20" cy="12" rx="4.5" ry="6" transform="rotate(-10 20 12)" />
                <ellipse cx="30" cy="12" rx="4.5" ry="6" transform="rotate(10 30 12)" />
                <ellipse cx="38" cy="20" rx="4.5" ry="6" transform="rotate(25 38 20)" />
                <path d="M12 34c0-5 5-7 8-12 2-3 6-3 8 0 3 5 9 7 9 12 0 7-7 8-13 5-6 3-12 2-12-5Z" />
              </svg>
            </div>
            <span>Preparing enamel pin…</span>
          </div>
        )}
        {loadError && <div className="pin-loader" role="alert">
          <span>Couldn’t load the pin.</span>
          <button type="button" onClick={retry}>Try again</button>
        </div>}
        <EnamelBadge key={resetKey} logo={source} alt={`Gold enamel pin of ${breed.name}`}
          className="breed-enamel-badge" style={badgeStyle}
          variant="original" finish="gold" rim={2.8} padding={0.5}
          seams={false} gloss={0.9} depth={6} shadow
          tilt={view.tilt} yaw={view.yaw} rotation={view.rotation}
          onViewChange={setView} onReady={() => setReady(true)}
          onLogoError={handleLogoError} />
      </div>
      <div className="pin-view-controls">
        <p>Drag to rotate · Arrow keys to adjust</p>
        <button type="button" onClick={resetView}>↺ Reset view</button>
        {!art && !photo && <small>Generic illustration · breed artwork unavailable</small>}
      </div>
    </div>
  );
}
