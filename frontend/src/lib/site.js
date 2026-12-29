export function breedSlug(name = "") {
  return name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function siteUrl() {
  const configured = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return configured.replace(/\/+$/, "");
}

export function publicApiUrl() {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5002").replace(/\/+$/, "");
}

export function pageSeo(title, description, path) {
  const socialTitle = `${title} | CanisInfo`;
  return {
    title, description, alternates: { canonical: path },
    openGraph: { type: "website", siteName: "CanisInfo", title: socialTitle, description,
      url: path, images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "CanisInfo dog breed guide" }] },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: ["/opengraph-image.png"] },
  };
}
