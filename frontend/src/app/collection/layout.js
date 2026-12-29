import { pageSeo } from "@/lib/site";
export const metadata = {
  ...pageSeo("My Collection", "Your saved dog breed profiles on CanisInfo.", "/collection"),
  robots: { index: false, follow: true },
};

export default function CollectionLayout({ children }) { return children; }
