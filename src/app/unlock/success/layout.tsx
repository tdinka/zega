import { pageMeta } from "@/lib/seo";

// The page itself runs in the browser, so its title and description live here.
export const metadata = pageMeta(
  "Payment confirmed",
  "Your unlock code.",
  "/unlock/success", { noindex: true },
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
