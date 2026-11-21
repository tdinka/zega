import { pageMeta } from "@/lib/seo";
import TestRunner from "@/components/TestRunner";
export const metadata = pageMeta(
  "Mock citizenship interview: answer out loud in English",
  "Practice the civics part of your naturalization interview by speaking. Questions are read aloud and your spoken answer is checked, like with a USCIS officer.",
  "/interview",
);
export default function Interview() {
  return <TestRunner mode="interview" />;
}
