"use client";

import { useEffect, useState } from "react";
import { breedKey, favoritesStorageKey } from "./breedPreferences";
import { publicApiUrl } from "@/lib/site";

export default function useBreedLibrary() {
  const [breeds, setBreeds] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [favorites, setFavorites] = useState([]);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    const read = () => {
      try {
        const saved = JSON.parse(localStorage.getItem(favoritesStorageKey) || "[]");
        setFavorites(Array.isArray(saved) ? saved.filter((key) => typeof key === "string") : []);
      } catch { setFavorites([]); }
    };
    read();
    setStorageReady(true);
    const sync = (event) => { if (event.key === favoritesStorageKey) read(); };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try { localStorage.setItem(favoritesStorageKey, JSON.stringify(favorites)); } catch {}
  }, [favorites, storageReady]);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    fetch(`${publicApiUrl()}/breeds`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load breeds");
        return response.json();
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        setBreeds(Array.isArray(data) ? data : []);
        setStatus("ready");
      })
      .catch(() => { if (!controller.signal.aborted) setStatus("error"); });
    return () => controller.abort();
  }, [attempt]);

  const toggleFavorite = (key) => {
    if (!key) return;
    setFavorites((current) => current.includes(key)
      ? current.filter((item) => item !== key) : [...current, key]);
  };
  return { breeds, status, favorites, storageReady, toggleFavorite,
    retry: () => setAttempt((value) => value + 1), keyFor: breedKey };
}
