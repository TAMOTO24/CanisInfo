"use client";

import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Breadcrumbs from "./Breadcrumbs";
import { getBreedPhoto } from "./breedPhotos";
import RadialEcho from "./AdaptiveRadialEcho";
import ChromaticButton from "./AdaptiveChromaticButton";
import EnamelBadge from "./AdaptiveEnamelBadge";
import { useVisualQuality } from "./useVisualQuality";
import { publicApiUrl } from "@/lib/site";

const RefractedText = lazy(() => import("./reactdrops-extras/refracted-text").then((m) => ({ default: m.RefractedText })));
const FractalGlass = lazy(() => import("./reactdrops-extras/fractal-glass").then((m) => ({ default: m.FractalGlass })));
const FanGallery = lazy(() => import("./reactdrops-extras/fan-gallery").then((m) => ({ default: m.FanGallery })));
const DepthField = lazy(() => import("./reactdrops-extras/depth-field").then((m) => ({ default: m.DepthField })));

function NearViewport({ children, fallback, className = "", once = false }) {
  const lite = useVisualQuality();
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!("IntersectionObserver" in window)) { setNear(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        if (once) observer.disconnect();
      } else if (!once) setNear(false);
    }, { rootMargin: "180px" });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [once]);
  return <div ref={ref} className={className}>
    {!lite && near ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
  </div>;
}

export default function AboutExperience() {
  const router = useRouter();
  const lite = useVisualQuality();
  const [overview, setOverview] = useState(null);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(true);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    const api = publicApiUrl();
    fetch(`${api}/site-overview`, { signal: controller.signal })
      .then(async (response) => {
        // Older backend instances still expose the MongoDB-backed breed list.
        if (response.status === 404) {
          const listResponse = await fetch(`${api}/breeds`, { signal: controller.signal });
          if (!listResponse.ok) throw new Error("Breed collection unavailable");
          const breeds = await listResponse.json();
          if (!Array.isArray(breeds)) throw new Error("Invalid breed collection");
          const countValues = (field) => new Set(breeds.map((breed) => breed[field]?.trim()).filter(Boolean)).size;
          return {
            breedCount: breeds.length,
            categoryCount: countValues("category"),
            originCount: countValues("origin"),
            featuredBreeds: [...breeds].sort((a, b) => (a.name || "").localeCompare(b.name || "")).slice(0, 8),
          };
        }
        if (!response.ok) throw new Error("Overview unavailable");
        return response.json();
      })
      .then((data) => { if (!controller.signal.aborted) { setOverview(data); setStatus("ready"); } })
      .catch(() => { if (!controller.signal.aborted) setStatus("error"); });
    return () => controller.abort();
  }, [attempt]);

  const gallery = useMemo(() => (overview?.featuredBreeds || []).map((breed) => ({
    src: getBreedPhoto(breed.name)?.src || breed.image_url,
    alt: breed.name,
    href: `/breeds?search=${encodeURIComponent(breed.name)}`,
  })).filter((item) => item.src), [overview]);
  const feature = gallery.find((item) => item.alt === "Golden Retriever") || gallery[0];

  return (
    <div className="about-page">
      <div className="about-container">
        <Breadcrumbs />
        <section className="about-hero">
          <div className="about-hero-bg" aria-hidden="true">
            <RadialEcho darkColor="#332015" blueColor="#734524" pinkColor="#a46635"
              redColor="#d49b55" wineColor="#f6d29a" centerX={1.15} centerY={0.1}
              speed={0.025} flow={0.7} maxFps={20} maxPixels={350000}
              resolutionScale={0.65} maxDpr={1} paused={reducedMotion} />
          </div>
          <div className="about-hero-copy">
            <span className="about-eyebrow">🐾 ABOUT US</span>
            <h1>About CanisInfo</h1>
            <div className="about-glass-title">
              {lite ? <span className="about-static-title">CANISINFO</span> :
              <Suspense fallback={<span className="about-static-title">CANISINFO</span>}>
              <RefractedText text="CANISINFO" theme="dark" fontSize="clamp(30px, 5.6vw, 78px)"
                topColor="#fff0bd" bottomColor="#b57436" beamColor="#ffe7b2"
                spectrumWarmColor="#e7a354" spectrumMiddleColor="#f8d690"
                spectrumCoolColor="#b88b61" colorIntensity={0.6}
                reveal={!reducedMotion} animateBeam={!reducedMotion} paused={reducedMotion} />
              </Suspense>}
            </div>
            <p>A friendly field guide for curious dog lovers. Explore breeds, discover their traits, and find the companions that catch your eye.</p>
            <ChromaticButton color="#a95b2e" colorMode="fixed" speed={0.45} borderRadius={28}
              entrance="none" onClick={() => router.push("/breeds")}>Explore breeds →</ChromaticButton>
          </div>
          <div className="about-hero-badge">
            <EnamelBadge logo="/IMG/golden-dog-pin.webp"
              alt="Golden CanisInfo dog pin" style={{ width: "100%", maxWidth: "none" }}
              variant="original" finish="gold" rim={2.8} padding={0.5} seams={false}
              gloss={0.9} depth={6} shadow tilt={-3.5} yaw={9.43} interactive={!reducedMotion} />
            <span>✦ CanisInfo pin</span>
          </div>
        </section>

        <section className="about-stats" aria-label="Live collection statistics">
          {[
            ["🐾", "Breeds", overview?.breedCount],
            ["▦", "Categories", overview?.categoryCount],
            ["◎", "Origins", overview?.originCount],
          ].map(([icon, label, value]) => (
            <div className="about-stat" key={label}>
              <span className="about-stat-icon" aria-hidden="true">{icon}</span>
              <div><strong>{status === "ready" ? value : "—"}</strong><span>{label}</span></div>
            </div>
          ))}
        </section>
        {status === "error" && <div className="about-data-error" role="alert">
          Collection data couldn’t load. <button onClick={() => setAttempt((n) => n + 1)}>Try again</button>
        </div>}

        <section className="about-story">
          <div>
            <span className="about-kicker">01 · OUR STORY</span>
            <h2>Made for dog people</h2>
            <p>CanisInfo brings breed information together in a playful, easy-to-explore guide. Each profile helps you learn about a breed’s origin, lifespan and temperament.</p>
            <p>Use the match finder to explore your preferences, and save the breeds you love to your collection.</p>
            <Link className="about-text-link" href="/match">Try the breed finder →</Link>
          </div>
          {feature && <NearViewport className="about-glass-frame" fallback={<img src={feature.src} alt={feature.alt} />}>
            <FractalGlass src={feature.src} alt={feature.alt} height="100%" borderRadius={18}
              hoverPreset="reveal-on-hover" hoverAnimation="circle" hoverRadius={95}
              coverage={1} distortion={14} blur={8} animateEntrance={!reducedMotion}
              disabled={reducedMotion} maxPixels={350000} />
          </NearViewport>}
        </section>

        {gallery.length > 0 && <>
          <section className="about-gallery">
            <span className="about-kicker">02 · FROM THE COLLECTION</span>
            <h2>Meet the breeds</h2>
            <p>Hover over a card to bring it forward. Select it to explore the breed.</p>
            <NearViewport className="about-fan" once fallback={<div className="about-fan-fallback">
              {gallery.slice(0, 4).map((item) => <Link key={item.alt} href={item.href}><img src={item.src} alt={item.alt} /></Link>)}
            </div>}>
              <FanGallery items={gallery} entrance="deal" trigger="auto" once
                cardWidth={145} aspectRatio={0.78} spacing={0.48} curve={0.16}
                tilt={8} lift={20} radius={16} speed={0.6} ariaLabel="Breed photo gallery" />
            </NearViewport>
          </section>
          <section className="about-depth">
            <NearViewport className="about-depth-inner" fallback={<div className="about-depth-fallback">
              <h2>Explore the collection</h2><Link href="/breeds">Browse all breeds →</Link>
            </div>}>
              <DepthField images={gallery.map((item) => item.src)} title="Explore the collection"
                subtitle="Find your next favorite breed." buttonText="Browse breeds" buttonHref="/breeds"
                secondaryButtonText="My collection" secondaryButtonHref="/collection"
                height={300} count={12} imageSize={4.5} imageRadius={14} speed={2}
                rotationSpeed={4} background="#f4dfbf" color="#303d46" paused={reducedMotion}
                fontSize="clamp(24px, 3.5vw, 42px)" />
            </NearViewport>
          </section>
        </>}
        <div className="about-footer"><Link href="/photo-credits">Photo credits</Link></div>
      </div>
    </div>
  );
}
