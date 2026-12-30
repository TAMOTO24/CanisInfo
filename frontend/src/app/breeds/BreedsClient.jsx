"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import BreedNav from "@/components/BreedNav";
import BreedCategories from "@/components/BreedCategories";
import DogList from "@/components/DogList";
import Breadcrumbs from "@/components/Breadcrumbs";
import BreedDetails from "@/components/BreedDetails";
import CartoonBackdrop from "@/components/CartoonBackdrop";
import { breedKey, favoritesStorageKey } from "@/components/breedPreferences";
import Link from "next/link";
import GlassHeading from "@/components/GlassHeading";
import { publicApiUrl } from "@/lib/site";

export default function Breeds({ initialBreeds }) {
  const [breeds, setBreeds] = useState(initialBreeds || []);
  const [listType, setListType] = useState("grid");
  const [category, setCategory] = useState("All breeds");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState(initialBreeds ? "ready" : "loading");
  const [attempt, setAttempt] = useState(0);
  const [favorites, setFavorites] = useState([]);
  const [favoritesLoaded, setFavoritesLoaded] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sort, setSort] = useState("collection");
  const [page, setPage] = useState({ key: "", count: 24 });
  const surpriseRequested = useRef(false);
  const requestedBreed = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSearch(params.get("search") || "");
    surpriseRequested.current = params.get("surprise") === "1";
    requestedBreed.current = params.get("breed");
    try {
      const saved = JSON.parse(window.localStorage.getItem(favoritesStorageKey) || "[]");
      if (Array.isArray(saved)) setFavorites(saved.filter((key) => typeof key === "string"));
    } catch {}
    setFavoritesLoaded(true);
  }, []);

  useEffect(() => {
    if (!favoritesLoaded) return;
    try { window.localStorage.setItem(favoritesStorageKey, JSON.stringify(favorites)); } catch {}
  }, [favorites, favoritesLoaded]);

  const toggleFavorite = (key) => {
    if (!key) return;
    setFavorites((previous) => previous.includes(key)
      ? previous.filter((item) => item !== key) : [...previous, key]);
  };

  useEffect(() => {
    let active = true;
    if (!initialBreeds || attempt > 0) setStatus("loading");
    const request = initialBreeds && attempt === 0
      ? Promise.resolve(initialBreeds)
      : fetch(`${publicApiUrl()}/breeds`).then((response) => {
        if (!response.ok) throw new Error("Could not load breeds");
        return response.json();
      });
    request.then((data) => {
        if (!active) return;
        const collection = Array.isArray(data) ? data : [];
        setBreeds(collection);
        setStatus("ready");
        if (requestedBreed.current) {
          const name = requestedBreed.current.trim().toLowerCase();
          const match = collection.find((breed) => breed.name?.trim().toLowerCase() === name);
          if (match) setSelected(match);
          requestedBreed.current = null;
          const url = new URL(window.location.href);
          url.searchParams.delete("breed");
          window.history.replaceState(window.history.state, "", url);
        } else if (surpriseRequested.current && collection.length) {
          surpriseRequested.current = false;
          setSelected(collection[Math.floor(Math.random() * collection.length)]);
          const url = new URL(window.location.href);
          url.searchParams.delete("surprise");
          window.history.replaceState(window.history.state, "", url);
        }
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => { active = false; };
  }, [attempt, initialBreeds]);

  const categories = useMemo(() => [
    "All breeds",
    ...Array.from(new Set(breeds.map((breed) => breed.category?.trim()).filter(Boolean))).sort(),
  ], [breeds]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const matches = breeds.filter((breed) =>
      (category === "All breeds" || breed.category?.trim() === category) &&
      (!onlyFavorites || favorites.includes(breedKey(breed))) &&
      (!query || [breed.name, breed.origin, breed.temperament, ...(breed.aliases || [])].some(
        (value) => value?.toLowerCase().includes(query)
      ))
    );
    if (sort !== "collection") {
      matches.sort((a, b) => (a.name || "").localeCompare(b.name || "") * (sort === "az" ? 1 : -1));
    }
    return matches;
  }, [breeds, category, search, onlyFavorites, favorites, sort]);
  const filterKey = JSON.stringify([category, search, onlyFavorites, sort, onlyFavorites ? favorites : []]);
  const visibleCount = page.key === filterKey ? page.count : 24;

  return (
    <div className="breeds-page">
      <div className="breeds-container">
        <Breadcrumbs />
        <section className="breeds-hero">
          <CartoonBackdrop className="breeds-backdrop" />
          <div className="hero-paws" aria-hidden="true">
            <span>🐾</span><span>🐾</span><span>🐾</span>
          </div>
          <div className="hero-copy">
            <span className="breeds-eyebrow"><span aria-hidden="true">✦</span> CANISINFO FIELD GUIDE</span>
            <GlassHeading>All Dog Breeds</GlassHeading>
            <p>Meet the breeds, discover their personalities, and find your new favorite.</p>
          </div>
          <div className="hero-stamp" aria-hidden="true">🐾</div>
        </section>
        <BreedNav search={search} setSearch={setSearch} listType={listType} setListType={setListType} />
        <div className="breeds-content">
          <BreedCategories categories={categories} dogCategory={category} setDogCategory={setCategory} />
          <section className="breed-results" aria-label="Dog breeds">
            <div className="results-heading">
              <h2>Breed collection</h2>
              <div className="collection-controls">
                {status === "ready" && <span>{filtered.length} {filtered.length === 1 ? "breed" : "breeds"}</span>}
                <button type="button" className="favorites-filter" aria-pressed={onlyFavorites}
                  onClick={() => setOnlyFavorites((value) => !value)}>
                  <span aria-hidden="true">{onlyFavorites ? "♥" : "♡"}</span> Favorites
                </button>
                <select aria-label="Sort breeds" value={sort} onChange={(event) => setSort(event.target.value)}>
                  <option value="collection">Collection order</option>
                  <option value="az">A–Z</option>
                  <option value="za">Z–A</option>
                </select>
              </div>
            </div>
            {status === "loading" ? <div className="breed-message" role="status">Loading breeds…</div> :
              status === "error" ? <div className="breed-message" role="alert">
                <p>Couldn’t load the breed collection.</p>
                <button onClick={() => setAttempt((value) => value + 1)}>Try again</button>
              </div> :
              <>
                <DogList breeds={filtered.slice(0, visibleCount)} listType={listType} onSelect={setSelected}
                  favorites={favorites} onToggleFavorite={toggleFavorite} />
                {visibleCount < filtered.length && <div className="breed-load-more">
                  <button type="button" className="guide-secondary"
                    onClick={() => setPage({ key: filterKey, count: visibleCount + 24 })}>
                    Show more breeds
                  </button>
                </div>}
              </>}
            <Link className="photo-credits-link" href="/photo-credits">Photo credits</Link>
          </section>
        </div>
      </div>
      {selected && <BreedDetails breed={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
