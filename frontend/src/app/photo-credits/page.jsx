import Link from "next/link";
import credits from "@/components/breedPhotoCredits.json";
import { pageSeo } from "@/lib/site";

export const metadata = pageSeo("Photo credits",
  "Photograph authors, sources and licenses for the CanisInfo dog breed guide.", "/photo-credits");

export default function PhotoCredits() {
  return (
    <section className="credits-page">
      <div className="credits-container">
        <Link href="/breeds">← Back to breeds</Link>
        <span className="breeds-eyebrow">🐾 CANISINFO</span>
        <h1>Photo credits</h1>
        <p>Breed photographs are from Wikimedia Commons. Images have been resized and converted to WebP.</p>
        <div className="credits-list">
          {Object.entries(credits).map(([breed, photo]) => (
            <article key={breed}>
              <img src={photo.src} alt="" />
              <div>
                <h2>{breed}</h2>
                <p>Photo by {photo.author}</p>
                <a href={photo.source} target="_blank" rel="noopener noreferrer">Original photograph</a>
                {" · "}{photo.licenseUrl
                  ? <a href={photo.licenseUrl.replace(/^http:/, "https:")} target="_blank" rel="noopener noreferrer">{photo.license}</a>
                  : photo.license}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
