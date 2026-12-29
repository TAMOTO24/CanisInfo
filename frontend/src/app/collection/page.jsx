"use client";

import { useState } from "react";
import Link from "next/link";
import GuidePageShell, { LibraryNotice } from "@/components/GuidePageShell";
import useBreedLibrary from "@/components/useBreedLibrary";
import DogList from "@/components/DogList";
import BreedDetails from "@/components/BreedDetails";
import CollectionFan from "@/components/CollectionFan";

export default function CollectionPage() {
  const library = useBreedLibrary();
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("gallery");
  const saved = library.breeds.filter((breed) => library.favorites.includes(library.keyFor(breed)));
  return (
    <GuidePageShell eyebrow="YOUR FIELD GUIDE" title="My Collection" icon="♥"
      description="A little home for the breeds you love. Save your favorites and revisit them anytime.">
      <section className="guide-panel">
        <div className="guide-panel-heading">
          <div><span className="guide-kicker">♥ SAVED BREEDS</span><h2>Your favorites</h2></div>
          <div className="collection-view-controls">
            {library.status === "ready" && <span className="guide-count">{saved.length} saved</span>}
            {saved.length > 1 && <div className="collection-view-switch" aria-label="Collection view">
              <button type="button" aria-pressed={view === "gallery"} onClick={() => setView("gallery")}>Gallery</button>
              <button type="button" aria-pressed={view === "cards"} onClick={() => setView("cards")}>Cards</button>
            </div>}
          </div>
        </div>
        <LibraryNotice status={library.status} retry={library.retry} />
        {library.status === "ready" && library.storageReady && (saved.length ? (
          saved.length > 1 && view === "gallery" ? <CollectionFan breeds={saved} /> : (
            <DogList breeds={saved} listType="grid" onSelect={setSelected}
              favorites={library.favorites} onToggleFavorite={library.toggleFavorite} />
          )
        ) : (
          <div className="guide-empty">
            <span aria-hidden="true">🐾</span>
            <h3>No favorites yet</h3>
            <p>Tap the heart on any breed card to save it here.</p>
            <Link href="/breeds">Explore breeds →</Link>
          </div>
        ))}
      </section>
      {selected && <BreedDetails breed={selected} onClose={() => setSelected(null)} />}
    </GuidePageShell>
  );
}
