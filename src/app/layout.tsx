import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/public-sans";
import "@fontsource/noto-sans-ethiopic/400.css";
import "@fontsource/noto-sans-ethiopic/600.css";
import "@fontsource/noto-sans-ethiopic/700.css";
import "./globals.css";
import { APP_NAME, SITE_URL, showDrafts } from "@/lib/config";
import { approvedAmharic } from "@/lib/seo";
import Shell from "@/components/Shell";

// The Amharic part ("seo.title" in content/ui.json) is added once Tsega approves it.
const HOME_AM = approvedAmharic("seo.title");
const HOME_TITLE = `${APP_NAME}: 2025 U.S. citizenship test prep with Amharic help${HOME_AM ? ` · ${HOME_AM}` : ""}`;
const HOME_DESCRIPTION =
  "Practice all 128 questions of the 2025 U.S. civics test, with Amharic explanations, real-rules practice tests and a spoken mock interview.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Each page sets its own title; " | Zega" is added to it. Pages without one use the home title.
  title: { default: HOME_TITLE, template: `%s | ${APP_NAME}` },
  description: HOME_DESCRIPTION,
  // Every other page sets its own address (see src/lib/seo.ts), so this one only applies to the home page.
  alternates: { canonical: "/" },
  openGraph: { title: HOME_TITLE, description: HOME_DESCRIPTION, url: "/", siteName: APP_NAME, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title: HOME_TITLE, description: HOME_DESCRIPTION },
  applicationName: APP_NAME,
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#1D3A6B", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen">
        {/* Before anything is drawn: mark returning learners, so the home page shows their "today" screen
            straight away instead of flashing the welcome page (see .landing-only in globals.css). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(JSON.parse(localStorage.getItem("zega.v1")||"{}").onboarded)document.documentElement.dataset.onboarded="1"}catch(e){}`,
          }}
        />
        <Shell drafts={showDrafts()}>{children}</Shell>
      </body>
    </html>
  );
}
