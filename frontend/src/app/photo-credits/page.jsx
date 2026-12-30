import Link from "next/link";
import { connection } from "next/server";
import { getServerBreeds } from "@/lib/breedData";
import { pageSeo } from "@/lib/site";
import { getBreedPhoto } from "@/components/breedPhotos";

export const metadata = pageSeo("Photo credits",
  "Photograph authors, sources and licenses for the CanisInfo dog breed guide.", "/photo-credits");

export default async function PhotoCredits() {
  await connection();
  const breeds = await getServerBreeds();
  const photos = (breeds || []).map((breed) => ({ breed, photo: getBreedPhoto(breed) }))
    .filter(({ photo }) => photo?.author);
  return (
    <section className="credits-page">
      <div className="credits-container">
        <Link href="/breeds">← Back to breeds</Link>
        <span className="breeds-eyebrow">🐾 CANISINFO</span>
        <h1>Photo credits</h1>
        <p>Photograph authors and licenses are provided by the breed catalog.</p>
        {!breeds && <p role="status">The catalog is currently unavailable.</p>}
        <div className="credits-list">
          {photos.map(({ breed, photo }) => (
            <article key={breed._id}>
              <img src={photo.src} alt="" loading="lazy" decoding="async" />
              <div>
                <h2>{breed.name}</h2>
                <p>Photo by {photo.author}</p>
                {photo.source && <a href={photo.source} target="_blank" rel="noopener noreferrer">Original photograph</a>}
                {photo.license && <> · {photo.licenseUrl
                  ? <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">{photo.license}</a>
                  : photo.license}</>}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
