"use client";

import { useState } from "react";
import AdaptiveEnamelBadge from "./AdaptiveEnamelBadge";
import DogPlaceholder from "./DogPlaceholder";
import { placeholderPin } from "./placeholderPin";

export default function PinDisplay({ source, loading = false, alt, className = "", style }) {
  const [readySource, setReadySource] = useState(null);
  const [failedSource, setFailedSource] = useState(null);
  const image = source && failedSource !== source ? source : placeholderPin;
  const failed = failedSource === image;
  const ready = !loading && (readySource === image || failed);
  return <div className={`pin-display ${className}`} style={style} data-ready={ready}>
    {!loading && (failed ? <DogPlaceholder label="Pin unavailable" /> :
      <AdaptiveEnamelBadge key={image} logo={image} alt={source && image === source ? alt : "Generic dog pin"}
        style={{ width: "100%", maxWidth: "none", height: "100%" }}
        variant="original" finish="gold" rim={2.8} padding={0.5} seams={false}
        gloss={0.9} depth={6} shadow tilt={-3.5} yaw={9.43}
        onReady={() => setReadySource(image)} onLogoError={() => setFailedSource(image)} />)}
    {!ready && <div className="pin-display-loader" role="status">
      <span className="pin-loader-ring" aria-hidden="true"><span>🐾</span></span>
      <small>Preparing pin…</small>
    </div>}
  </div>;
}
