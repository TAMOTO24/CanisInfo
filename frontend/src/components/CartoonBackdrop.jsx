"use client";

import { useEffect, useState } from "react";
import { RadialEcho } from "./reactdrops/radial-echo";

export default function CartoonBackdrop({ className = "" }) {
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  return (
    <div className={`cartoon-backdrop ${className}`} aria-hidden="true">
      <RadialEcho
        darkColor="#986239"
        blueColor="#dda462"
        pinkColor="#efbd7f"
        redColor="#f8d6a2"
        wineColor="#fff1d8"
        centerX={1.18}
        centerY={0.16}
        ringScale={1.1}
        radius={0.64}
        speed={0.025}
        flow={0.7}
        grain={0.035}
        blur={0.025}
        blurSamples={9}
        resolutionScale={0.65}
        maxDpr={1}
        maxPixels={350000}
        maxFps={20}
        paused={paused}
      />
    </div>
  );
}
