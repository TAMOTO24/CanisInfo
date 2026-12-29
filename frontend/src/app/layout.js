import Header from "@/components/Header/Header";
import "../globals.css";
import { VisualQuality } from "@/components/useVisualQuality";
import { siteUrl } from "@/lib/site";

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "CanisInfo — Dog Breed Guide", template: "%s | CanisInfo" },
  description: "Explore dog breeds, compare their traits and find your next favorite in the CanisInfo field guide.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", siteName: "CanisInfo", title: "CanisInfo — Dog Breed Guide",
    description: "Explore dog breeds, their personalities and origins.",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-visual-quality="lite">
      <head>
        <link rel="preload" href="/fonts/zilla-slab-regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body className="h-dvh overflow-hidden">
        <VisualQuality />
        <Header />
        <main className="pt-[72px] h-full overflow-hidden flex flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
