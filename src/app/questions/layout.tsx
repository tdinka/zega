import { approvedAmharic, pageMeta } from "@/lib/seo";

const AM = approvedAmharic("questions.title"); // "ሁሉም 128 የሲቪክስ ጥያቄዎች", approved Oct 28, 2026

// The page itself runs in the browser, so its title and description live here.
export const metadata = pageMeta(
  `128 civics test questions and answers (2025)${AM ? ` · ${AM}` : ""}`,
  "Every question and official answer from the 2025 U.S. citizenship civics test (USCIS Form M-1778), with the 20 questions for applicants 65 and older marked.",
  "/questions",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
