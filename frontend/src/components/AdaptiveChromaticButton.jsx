"use client";

import { lazy, Suspense } from "react";
import { useVisualQuality } from "./useVisualQuality";

const ChromaticButton = lazy(
  () => import("./reactdrops/chromatic-button").then((module) => ({ default: module.ChromaticButton })),
);

export default function AdaptiveChromaticButton(props) {
  const lite = useVisualQuality();
  const { children, type = "button", onClick, disabled, className = "", style } = props;
  const fallback = <button type={type} onClick={onClick} disabled={disabled} aria-label={props["aria-label"]}
    className={`chromatic-button lite-button ${className}`} style={style}>{children}</button>;
  return lite ? fallback : <Suspense fallback={fallback}><ChromaticButton {...props} /></Suspense>;
}
