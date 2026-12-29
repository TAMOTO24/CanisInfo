"use client";

import { lazy, Suspense } from "react";
import { useVisualQuality } from "./useVisualQuality";

const RefractedText = lazy(() => import("./reactdrops-extras/refracted-text").then((module) => ({ default: module.RefractedText })));

export default function GlassHeading({ children, className = "" }) {
  const lite = useVisualQuality();
  const fallback = <span className="glass-heading-fallback">{children}</span>;
  return (
    <h1 className={`glass-heading ${className}`}>
      {lite ? fallback : <Suspense fallback={fallback}>
      <RefractedText text={children} theme="light" fontSize="clamp(30px, 4.2vw, 56px)"
        topColor="#89532e" bottomColor="#593318" beamColor="#f7d69b"
        spectrumWarmColor="#d6984c" spectrumMiddleColor="#edc887"
        spectrumCoolColor="#b0835d" colorIntensity={0.45} animateBeam={false} />
      </Suspense>}
    </h1>
  );
}
