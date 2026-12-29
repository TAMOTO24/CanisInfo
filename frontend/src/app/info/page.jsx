import Link from "next/link";

export default function Info() {
  return (
    <section className="info-page">
      <span className="breeds-eyebrow">🐾 ABOUT CANISINFO</span>
      <h1>Welcome to CanisInfo</h1>
      <p>Explore our collection of dog breeds and learn about their origins, personalities, and life spans.</p>
      <Link href="/breeds">Explore breeds →</Link>
      <Link href="/photo-credits">Photo credits</Link>
    </section>
  );
}
