import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getServerBreeds, getServerBreed } from "@/lib/breedData";
import { breedSlug, siteUrl } from "@/lib/site";
import { getBreedPhoto } from "@/components/breedPhotos";
import BreedPinAction from "@/components/BreedPinAction";
import { breedFacts } from "@/lib/breedFacts";
import { BreedImage } from "@/components/DogList";

export async function generateMetadata({ params }) {
  await connection();
  const { slug } = await params;
  const breed = await getServerBreed(slug);
  if (!breed) return { title: "Breed not found", robots: { index: false } };
  const description = (breed.description || `Explore the origin, temperament and life span of the ${breed.name}.`).slice(0, 160);
  const image = breed.image_url;
  const url = `/breeds/${slug}`;
  return {
    title: breed.name, description, alternates: { canonical: url },
    openGraph: { type: "article", title: `${breed.name} | CanisInfo`, description,
      url, ...(image ? { images: [{ url: image, alt: breed.name }] } : {}) },
    twitter: { card: "summary_large_image", title: `${breed.name} | CanisInfo`, description,
      ...(image ? { images: [image] } : {}) },
  };
}

export default async function BreedPage({ params }) {
  await connection();
  const { slug } = await params;
  const breeds = await getServerBreeds();
  if (!breeds) throw new Error("Breed collection is unavailable");
  const breed = await getServerBreed(slug);
  if (!breed) notFound();
  const credit = getBreedPhoto(breed);
  const image = breed.image_url;
  const structuredData = {
    "@context": "https://schema.org", "@type": "Article",
    headline: `${breed.name} dog breed`, description: breed.description,
    mainEntityOfPage: `${siteUrl()}/breeds/${slug}`,
    ...(image ? { image: new URL(image, siteUrl()).href } : {}),
    publisher: { "@type": "Organization", name: "CanisInfo" },
  };
  return (
    <div className="profile-page">
      <article className="profile-article">
        <nav className="profile-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link> <span>›</span> <Link href="/breeds">Breeds</Link> <span>›</span> {breed.name}
        </nav>
        <div className="profile-layout">
          <div>
            <span className="about-kicker">🐾 CANISINFO FIELD GUIDE</span>
            <h1>{breed.name}</h1>
            <p className="profile-description">{breed.description}</p>
            <dl className="detail-facts profile-facts">
              {breedFacts(breed).map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
            <BreedPinAction breed={breed} />
          </div>
          <figure className="profile-figure">
            <BreedImage src={image} name={breed.name} priority />
            {credit?.author && <figcaption>Photo by {credit.author} · {credit.source && <a href={credit.source}>Source</a>} · {credit.licenseUrl
              ? <a href={credit.licenseUrl.replace(/^http:/, "https:")}>{credit.license}</a> : credit.license} · Resized</figcaption>}
          </figure>
        </div>
        <section className="profile-related">
          <h2>Explore more breeds</h2>
          <div>{breeds.filter((item) => item._id !== breed._id).slice(0, 4).map((item) => (
            <Link key={item._id} href={`/breeds/${breedSlug(item.name)}`} prefetch={false}>{item.name} →</Link>
          ))}</div>
          <Link href="/breeds">Browse all breeds →</Link>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }} />
      </article>
    </div>
  );
}
