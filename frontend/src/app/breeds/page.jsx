"use client";

import { useEffect, useMemo, useState } from "react";
import BreedNav from "@/components/BreedNav";
import BreedCategories from "@/components/BreedCategories";
import DogList from "@/components/DogList";
import Breadcrumbs from "@/components/Breadcrumbs";
import BreedDetails from "@/components/BreedDetails";
import axios from "axios";

export default function Breeds() {
  const [breeds, setBreeds] = useState([]);
  const [listType, setListType] = useState("grid");
  const [category, setCategory] = useState("All breeds");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setSearch(new URLSearchParams(window.location.search).get("search") || "");
  }, []);

  useEffect(() => {
    let active = true;
    setStatus("loading");
    axios.get("http://localhost:5002/breeds")
      .then(({ data }) => {
        if (!active) return;
        setBreeds(Array.isArray(data) ? data : []);
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => { active = false; };
  }, [attempt]);

  const categories = useMemo(() => [
    "All breeds",
    ...Array.from(new Set(breeds.map((breed) => breed.category?.trim()).filter(Boolean))).sort(),
  ], [breeds]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return breeds.filter((breed) =>
      (category === "All breeds" || breed.category?.trim() === category) &&
      (!query || [breed.name, breed.origin, breed.temperament].some(
        (value) => value?.toLowerCase().includes(query)
      ))
    );
  }, [breeds, category, search]);

  return (
    <div className="breeds-page">
      <div className="breeds-container">
        <Breadcrumbs />
        <section className="breeds-hero">
          <div className="hero-paws" aria-hidden="true">
            <span>🐾</span><span>🐾</span><span>🐾</span>
          </div>
          <div className="hero-copy">
            <span className="breeds-eyebrow"><span aria-hidden="true">✦</span> CANISINFO FIELD GUIDE</span>
            <h1>All Dog Breeds</h1>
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
              {status === "ready" && <span>{filtered.length} {filtered.length === 1 ? "breed" : "breeds"}</span>}
            </div>
            {status === "loading" ? <div className="breed-message" role="status">Loading breeds…</div> :
              status === "error" ? <div className="breed-message" role="alert">
                <p>Couldn’t load the breed collection.</p>
                <button onClick={() => setAttempt((value) => value + 1)}>Try again</button>
              </div> :
              <DogList breeds={filtered} listType={listType} onSelect={setSelected} />}
          </section>
        </div>
      </div>
      {selected && <BreedDetails breed={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
