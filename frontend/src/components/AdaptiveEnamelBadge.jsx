"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { useVisualQuality } from "./useVisualQuality";

const EnamelBadge = lazy(() => import("./enamel-badge").then((module) => ({ default: module.EnamelBadge })));

export default function AdaptiveEnamelBadge(props) {
  const lite = useVisualQuality();
  const [activated, setActivated] = useState(false);
  const [allowMotion, setAllowMotion] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setAllowMotion(!media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  const { logo, alt, className, style } = props;
  const canActivate = lite && allowMotion && props.interactive !== false;
  const fallback = (
    <span className={className} style={{ display: "inline-block", aspectRatio: "4 / 5", ...style }}
      {...(canActivate && !activated ? {
        role: "button", tabIndex: 0, "aria-label": `Enable interactive view of ${alt || "pin"}`,
        onClick: () => setActivated(true),
        onKeyDown: (event) => {
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setActivated(true); }
        },
      } : {})}>
      <img src={logo} alt={alt} decoding="async"
        onLoad={() => { if (lite && !(activated && allowMotion)) props.onReady?.(); }}
        onError={() => props.onLogoError?.()}
        style={{ width: "100%", height: "100%", objectFit: "contain" }} />
    </span>
  );
  return lite && !(activated && allowMotion) ? fallback :
    <Suspense fallback={fallback}><EnamelBadge {...props} /></Suspense>;
}
