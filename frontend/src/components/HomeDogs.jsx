"use client";

import { useRef, useState } from "react";
import { useVisualQuality } from "./useVisualQuality";

const lanes = [
  { top: "5%", duration: 24, delay: -6, right: true, first: 1 },
  { top: "23%", duration: 30, delay: -20, first: 2 },
  { top: "48%", duration: 27, delay: -14, right: true, first: 4 },
  { top: "73%", duration: 32, delay: -8, first: 7 },
  { top: "88%", duration: 29, delay: -21, right: true, first: 8 },
];

function Runner({ lane, onBark, index, dog }) {
  const [burst, setBurst] = useState(0);
  const [showBurst, setShowBurst] = useState(false);
  const heights = [dog.height_cm?.male?.max, dog.height_cm?.female?.max].filter(Number.isFinite);
  const height = heights.length ? Math.max(...heights) : 40;

  const bark = () => {
    onBark();
    setBurst((value) => value + 1);
    setShowBurst(true);
  };

  return (
    <div
      className={`home-dog-track ${lane.right ? "home-dog-right" : ""}`}
      style={{
        "--lane-top": lane.top,
        "--dog-height": `${Math.max(36, Math.min(105, height * 1.5))}px`,
        "--travel-time": `${lane.duration}s`,
        "--travel-delay": `${lane.delay}s`,
        "--rest-left": `${8 + ((index * 13) % 78)}%`,
      }}
    >
      <button
        type="button"
        className="home-dog-button"
        onClick={bark}
        aria-label={`Pet the running ${dog.name}`}
      >
        <img
          className="home-dog-image"
          draggable="false"
          decoding="async" fetchPriority="low"
          alt=""
          src={dog.pin_image_url}
        />
        {showBurst && (
          <svg
            key={burst}
            className="bark-burst"
            viewBox="0 0 120 100"
            aria-hidden="true"
            onAnimationEnd={() => setShowBurst(false)}
          >
            <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <path d="M60 14V3M39 19l-7-10M22 30 10 23M15 49H3M22 70 10 77M39 82l-7 12M60 86v11M81 82l7 12M98 70l12 7M105 49h12M98 30l12-7M81 19l7-10" />
            </g>
          </svg>
        )}
      </button>
    </div>
  );
}

export default function HomeDogs({ breeds = [] }) {
  const lite = useVisualQuality();
  const soundRef = useRef(null);
  const playBark = () => {
    if (!soundRef.current) {
      soundRef.current = new Audio("/sounds/dog-bark.wav");
      soundRef.current.volume = 0.30;
    }
    soundRef.current.currentTime = 0;
    soundRef.current.play().catch(() => {});
  };

  return (
    <div className="home-dogs" aria-label="Running dogs">
      {lanes.slice(0, lite ? 2 : lanes.length).map((lane, index) => (
        breeds[index]?.pin_image_url && <Runner key={breeds[index]._id || index} lane={lane} index={index}
          dog={breeds[index]} onBark={playBark} />
      ))}
    </div>
  );
}
