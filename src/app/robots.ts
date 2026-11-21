import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

// learnzega.com/robots.txt. Cloudflare adds its own "content signals" comments on top of this.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/review", "/unlock/success", "/progress"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
