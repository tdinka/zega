import { pageMeta } from "@/lib/seo";

// The page itself runs in the browser, so its title and description live here.
export const metadata = pageMeta(
  "Your progress",
  "Your study progress, saved on this device.",
  "/progress", { noindex: true },
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
