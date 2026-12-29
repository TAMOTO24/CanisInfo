import AboutExperience from "@/components/AboutExperience";
import { pageSeo } from "@/lib/site";

export const metadata = pageSeo("About us",
  "Learn about CanisInfo, a friendly dog breed field guide with a growing collection of breed profiles.", "/info");

export default function Info() {
  return <AboutExperience />;
}
