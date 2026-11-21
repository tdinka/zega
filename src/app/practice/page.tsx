import { pageMeta } from "@/lib/seo";
import TestRunner from "@/components/TestRunner";
export const metadata = pageMeta(
  "Free practice test: 2025 U.S. citizenship civics test",
  "Take a practice civics test with the real 2025 rules: 20 questions, pass with 12 right, stop after 9 wrong. Your first test is free.",
  "/practice",
);
export default function Practice() {
  return <TestRunner mode="practice" />;
}
