import { pageMeta } from "@/lib/seo";

// The page itself runs in the browser, so its title and description live here.
export const metadata = pageMeta(
  "Study the 128 civics questions with flashcards",
  "Learn the 2025 U.S. civics test questions with flashcards that repeat the ones you miss. Official English answers, with Amharic explanations.",
  "/study",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
