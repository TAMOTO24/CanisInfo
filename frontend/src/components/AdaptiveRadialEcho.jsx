"use client";

import { lazy, Suspense } from "react";
import { useVisualQuality } from "./useVisualQuality";

const RadialEcho = lazy(() => import("./reactdrops/radial-echo").then((module) => ({ default: module.RadialEcho })));

export default function AdaptiveRadialEcho(props) {
  const lite = useVisualQuality();
  const { darkColor = "#986239", blueColor = "#dda462", pinkColor = "#efbd7f",
    redColor = "#f8d6a2", wineColor = "#fff1d8" } = props;
  const fallback = <div className="adaptive-echo-fallback" aria-hidden="true" style={{
    background: `radial-gradient(ellipse at 115% 10%, ${darkColor}, ${blueColor} 32%, ${pinkColor} 48%, ${redColor} 65%, ${wineColor} 85%)`,
  }} />;
  return lite ? fallback : <Suspense fallback={fallback}><RadialEcho {...props} /></Suspense>;
}
