import { pageMeta } from "@/lib/seo";
import { PRICE_LABEL, REFUND_DAYS } from "@/lib/config";

// The page itself runs in the browser, so its title and description live here.
export const metadata = pageMeta(
  `Unlock everything for ${PRICE_LABEL}`,
  `One payment of ${PRICE_LABEL}, no account and no subscription: Amharic help for all 128 questions, unlimited practice tests and the spoken mock interview. ${REFUND_DAYS}-day refund.`,
  "/unlock",
);

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
