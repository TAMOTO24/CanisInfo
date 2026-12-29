import { pageSeo } from "@/lib/site";
export const metadata = pageSeo("Find Your Match",
  "Answer four questions about activity, size, grooming and personality to explore dog breeds that may suit your lifestyle.", "/match");

export default function MatchLayout({ children }) { return children; }
