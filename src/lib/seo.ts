import type { Metadata } from "next";
import { APP_NAME } from "@/lib/config";
import ui from "../../content/ui.json";

/**
 * An Amharic screen text from content/ui.json, but only once Tsega has approved it,
 * for titles Google shows. Unapproved Amharic never goes into a title, not even in dev.
 */
export function approvedAmharic(key: string): string | null {
  const item = (ui.items as Record<string, { am: string; reviewed: boolean }>)[key];
  return item?.reviewed && item.am ? item.am : null;
}

/**
 * Title, description and address for one page, as Google and link previews
 * (Facebook, Telegram, WhatsApp) see them. " | Zega" is added to the title. `path` is the page's own address, so the Railway address and
 * learnzega.com count as one site.
 */
export function pageMeta(title: string, description: string, path: string, opts: { noindex?: boolean } = {}): Metadata {
  const full = `${title} | ${APP_NAME}`;
  // The share picture is src/app/opengraph-image.tsx. It's named here because a page that
  // sets its own openGraph otherwise loses it.
  const images = [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${APP_NAME}: 2025 U.S. citizenship test prep with Amharic help` }];
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, siteName: APP_NAME, type: "website", locale: "en_US", images },
    twitter: { card: "summary_large_image", title: full, description, images },
    ...(opts.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}
