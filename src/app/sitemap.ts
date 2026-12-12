import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { QUESTIONS } from "@/lib/content";

// The list of pages Google should read (learnzega.com/sitemap.xml).
// Personal pages (progress, unlock success) and the review screen are left out on purpose.
const PAGES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/questions", priority: 0.9, changeFrequency: "monthly" },
  { path: "/amharic", priority: 0.9, changeFrequency: "monthly" },
  { path: "/practice", priority: 0.8, changeFrequency: "monthly" },
  { path: "/interview", priority: 0.8, changeFrequency: "monthly" },
  { path: "/study", priority: 0.7, changeFrequency: "monthly" },
  { path: "/unlock", priority: 0.5, changeFrequency: "monthly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = PAGES.map(({ path, ...rest }) => ({ url: `${SITE_URL}${path === "/" ? "" : path}`, ...rest }));
  // One page per question (src/app/questions/[n]).
  const questions = QUESTIONS.map((q) => ({ url: `${SITE_URL}/questions/${q.n}`, priority: 0.6, changeFrequency: "monthly" as const }));
  return [...pages, ...questions];
}
