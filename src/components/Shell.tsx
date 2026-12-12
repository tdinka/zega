"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DraftsContext, T } from "./Amharic";
import { Icon } from "./Icons";
import { APP_NAME, APP_NAME_AM, SUPPORT_EMAIL } from "@/lib/config";
import { isUnlocked, useStore } from "@/lib/store";

// Phone tab bar: five places, each with a picture. "Test" covers the practice test and the mock interview.
const TABS = [
  { href: "/", k: "nav.home", icon: Icon.Home, also: [] as string[] },
  { href: "/study", k: "nav.study", icon: Icon.Cards, also: [] },
  { href: "/practice", k: "nav.practice", icon: Icon.Test, also: ["/interview"] },
  { href: "/questions", k: "nav.questions", icon: Icon.List, also: [] },
  { href: "/progress", k: "nav.progress", icon: Icon.Chart, also: [] },
];

// Wide screens: a row of links in the header.
const NAV = [
  ["/study", "nav.study"],
  ["/practice", "nav.practice"],
  ["/interview", "nav.interview"],
  ["/questions", "nav.questions"],
  ["/progress", "nav.progress"],
] as const;

function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-navy">
      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-navy">
        <Icon.Star className="h-[18px] w-[18px] text-marigold" />
      </span>
      {APP_NAME}
      <span lang="am" className="font-ethi text-base font-normal text-ink-soft">
        {APP_NAME_AM}
      </span>
    </Link>
  );
}

export default function Shell({ drafts, children }: { drafts: boolean; children: React.ReactNode }) {
  const path = usePathname();
  const [store, , ready] = useStore();
  const unlocked = ready && isUnlocked(store);

  // Outreach links look like learnzega.com/?ref=telegram. Remember the first label, so a later
  // purchase can say where the buyer came from (sent to Stripe with the payment, nothing else).
  useEffect(() => {
    try {
      const ref = new URLSearchParams(window.location.search).get("ref");
      if (ref && !localStorage.getItem("zega.ref")) localStorage.setItem("zega.ref", ref.slice(0, 40));
    } catch {}
  }, []);
  const isActive = (href: string, also: string[] = []) =>
    [href, ...also].some((h) => (h === "/" ? path === "/" : path === h || path.startsWith(`${h}/`)));

  return (
    <DraftsContext.Provider value={drafts}>
      {drafts && (
        <div className="bg-marigold-50 px-4 py-1.5 text-center text-xs text-ink">
          Review mode: Amharic you haven't approved yet is shown with a <b>DRAFT</b> label. The live site hides it.{" "}
          <Link href="/review" className="font-semibold underline">Review Amharic</Link>
        </div>
      )}
      <header className="sticky top-[env(safe-area-inset-top,0px)] z-20 border-b border-line/70 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <Wordmark />
          <nav className="hidden items-center gap-0.5 text-sm md:flex lg:gap-1">
            {NAV.map(([href, k]) => (
              <Link
                key={href}
                href={href}
                className={`whitespace-nowrap rounded-lg px-2 py-2 transition lg:px-3 ${isActive(href) ? "bg-marigold-50 font-semibold text-navy" : "text-ink-soft hover:bg-paper hover:text-ink"}`}
              >
                <T k={k} amClass="hidden" />
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {!unlocked && (
              <Link href="/unlock" className="chip whitespace-nowrap bg-marigold-50 py-1.5 text-marigold-dark hover:bg-marigold/20">
                <Icon.Lock className="h-3.5 w-3.5" />
                Unlock all
              </Link>
            )}
            <Link
              href="/start"
              aria-label="Settings"
              className={`flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-paper ${isActive("/start") ? "text-navy" : "text-ink-soft"}`}
            >
              <Icon.Gear className="h-[22px] w-[22px]" />
            </Link>
          </div>
        </div>
      </header>

      <main>{children}</main>

      {/* The bottom padding keeps the footer clear of the phone tab bar. */}
      <footer className="mt-16 border-t border-line/70 pb-[calc(env(safe-area-inset-bottom,0px)+5rem)] md:pb-0">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-8 text-sm text-ink-soft sm:px-6">
          <T k="common.disclaimer" as="p" />
          <p>
            Questions and answers come from the official USCIS 2025 civics test (Form M-1778).{" "}
            <Link href="/amharic" className="underline">Questions in Amharic</Link> · <Link href="/terms" className="underline">Terms</Link> · <Link href="/privacy" className="underline">Privacy</Link> · Help:{" "}
            <span className="select-all">{SUPPORT_EMAIL}</span>
          </p>
        </div>
      </footer>

      {/* Phone tab bar */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line/70 bg-white/95 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-6px_20px_-12px_rgba(19,33,58,0.25)] backdrop-blur md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5">
          {TABS.map(({ href, k, icon: TabIcon, also }) => {
            const on = isActive(href, also);
            return (
              <Link
                key={href}
                href={href}
                aria-current={on ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 px-0.5 pb-1.5 pt-2 text-center text-[11px] leading-tight transition ${on ? "font-semibold text-navy" : "text-ink-soft"}`}
              >
                <span className={`flex h-7 w-12 items-center justify-center rounded-full transition ${on ? "bg-marigold-50" : ""}`}>
                  <TabIcon className="h-[22px] w-[22px]" />
                </span>
                <T k={k} amClass="text-[10px] !mt-0 !leading-tight" approvedOnly />
              </Link>
            );
          })}
        </div>
      </nav>
    </DraftsContext.Provider>
  );
}
