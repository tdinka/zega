import { pageMeta } from "@/lib/seo";

// The page itself runs in the browser, so its title and description live here.
export const metadata = pageMeta(
  "Get started",
  "Choose your test version and start studying for the 2025 U.S. citizenship civics test.",
  "/start",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
