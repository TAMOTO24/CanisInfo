"use client";

import { useEffect, useSyncExternalStore } from "react";

function getLite() {
  if (typeof window === "undefined") return true;
  const nav = window.navigator;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    Boolean(nav.connection?.saveData) ||
    ["slow-2g", "2g", "3g"].includes(nav.connection?.effectiveType) ||
    (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) ||
    (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 4) ||
    window.matchMedia("(pointer: coarse) and (max-width: 700px)").matches;
}

function subscribe(callback) {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = window.matchMedia("(pointer: coarse) and (max-width: 700px)");
  motion.addEventListener("change", callback);
  pointer.addEventListener("change", callback);
  window.navigator.connection?.addEventListener?.("change", callback);
  return () => {
    motion.removeEventListener("change", callback);
    pointer.removeEventListener("change", callback);
    window.navigator.connection?.removeEventListener?.("change", callback);
  };
}

export function useVisualQuality() {
  return useSyncExternalStore(subscribe, getLite, () => true);
}

export function VisualQuality() {
  const lite = useVisualQuality();
  useEffect(() => {
    document.documentElement.dataset.visualQuality = lite ? "lite" : "full";
  }, [lite]);
  return null;
}
