"use client";

import { RefractedText } from "./reactdrops-extras/refracted-text";

export default function GlassHeading({ children, className = "" }) {
  return (
    <h1 className={`glass-heading ${className}`}>
      <RefractedText text={children} theme="light" fontSize="clamp(30px, 4.2vw, 56px)"
        topColor="#89532e" bottomColor="#593318" beamColor="#f7d69b"
        spectrumWarmColor="#d6984c" spectrumMiddleColor="#edc887"
        spectrumCoolColor="#b0835d" colorIntensity={0.45} animateBeam={false} />
    </h1>
  );
}
