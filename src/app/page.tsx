"use client";

import Link from "next/link";
import { QuestionAmharic, T } from "@/components/Amharic";
import { Icon } from "@/components/Icons";
import ShareButton from "@/components/ShareButton";
import Ring from "@/components/Ring";
import { poolFor, QUESTIONS } from "@/lib/content";
import { PRICE_LABEL, REFUND_DAYS } from "@/lib/config";
import { answeredToday, DAILY_GOAL, FREE_TESTS, isUnlocked, knownCount, streakOf, useStore, type Store } from "@/lib/store";

// A real question from the test, shown the way the app shows every card.
const SAMPLE = QUESTIONS.find((q) => q.n === 121)!;

const FEATURES = [
  ["1", Icon.Cards],
  ["2", Icon.Test],
  ["3", Icon.Mic],
  ["4", Icon.Globe],
] as const;

export default function Home() {
  const [store, , ready] = useStore();
  const returning = ready && store.onboarded;

  return (
    <>
      {returning && <Today store={store} />}
      {/* The welcome page. Hidden for returning learners (see .landing-only), but always in the page for Google. */}
      {!returning && (
        <div className="landing-only">
          <Welcome />
        </div>
      )}
    </>
  );
}

// ---------- Returning learners: what to do today ----------

function Today({ store }: { store: Store }) {
  const { test } = store.settings;
  const pool = poolFor(test);
  const unlocked = isUnlocked(store);
  const today = answeredToday(store);
  const streak = streakOf(store);
  const known = knownCount(store, pool.map((q) => q.n));
  const goalMet = today >= DAILY_GOAL;
  // Cards the learner got wrong last time (box 1 set by a miss, not just "new").
  const missed = pool.filter((q) => store.boxes[q.n] === 1).slice(0, 4);
  const freeTestLeft = store.freeTestsUsed < FREE_TESTS;

  const tiles = [
    { href: "/study", icon: Icon.Cards, k: "study.title", note: `${known} of ${pool.length} known well`, lock: false },
    { href: "/practice", icon: Icon.Test, k: "test.title", note: unlocked ? "Real test rules" : freeTestLeft ? "1 free test" : "Unlock for more tests", lock: !unlocked && !freeTestLeft },
    { href: "/interview", icon: Icon.Mic, k: "interview.title", note: "Answer out loud", lock: !unlocked },
    { href: "/questions", icon: Icon.List, k: "nav.questions", note: "Read and search", lock: false },
  ];

  return (
    <div className="page rise">
      <div className="flex items-center justify-between gap-3">
        <h1 className="page-title">Welcome back</h1>
        <span className={`chip py-1.5 ${streak > 0 ? "bg-marigold-50 text-marigold-dark" : "bg-paper-200 text-ink-soft"}`}>
          <Icon.Flame className="h-4 w-4" />
          {streak > 0 ? `${streak} day${streak === 1 ? "" : "s"} in a row` : "Start your streak"}
        </span>
      </div>

      {/* Today's goal */}
      <section className="mt-5 overflow-hidden rounded-2xl bg-navy text-white shadow-lift">
        <div className="flex items-center gap-5 p-5 sm:p-6">
          <Ring value={today / DAILY_GOAL} size={104} stroke={10} track="rgba(255,255,255,0.18)">
            <span className="font-display text-2xl font-semibold tabular-nums leading-none">
              {Math.min(today, 99)}
              <span className="text-base text-white/60">/{DAILY_GOAL}</span>
            </span>
            <span className="mt-1 text-[11px] text-white/70">today</span>
          </Ring>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold uppercase tracking-wider text-marigold">Today's goal</p>
            <p className="mt-1 font-display text-xl font-semibold leading-snug">
              {goalMet ? "Goal reached. Well done!" : today > 0 ? `${DAILY_GOAL - today} more to reach today's goal` : `Answer ${DAILY_GOAL} questions today`}
            </p>
            <p className="mt-1 text-sm text-white/75">A little every day is the best way to remember.</p>
          </div>
        </div>
        <div className="px-5 pb-5 sm:px-6 sm:pb-6">
          <Link href="/study" className="btn-accent w-full">
            {goalMet ? "Keep studying" : today > 0 ? "Continue studying" : "Start today's cards"}
            <Icon.Arrow className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Activities */}
      <section className="mt-6 grid grid-cols-2 gap-3">
        {tiles.map(({ href, icon: TileIcon, k, note, lock }) => (
          <Link key={href} href={href} className="card group relative flex flex-col gap-3 p-4 transition hover:border-navy/40 active:scale-[0.98]">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy">
              <TileIcon className="h-6 w-6" />
            </span>
            {lock && (
              <span className="chip absolute right-3 top-3 bg-marigold-50 text-marigold-dark">
                <Icon.Lock className="h-3.5 w-3.5" />
              </span>
            )}
            <span>
              <T k={k} className="block font-semibold leading-snug" amClass="text-xs" />
              <span className="mt-1 block text-xs text-ink-soft">{note}</span>
            </span>
          </Link>
        ))}
      </section>

      {/* Overall progress */}
      <Link href="/progress" className="card mt-3 block p-4 transition hover:border-navy/40">
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-semibold">Questions you know well</span>
          <span className="text-sm tabular-nums text-ink-soft">
            <b className="text-ink">{known}</b> of {pool.length}
          </span>
        </div>
        <div className="bar mt-2.5" role="progressbar" aria-valuemin={0} aria-valuemax={pool.length} aria-valuenow={known}>
          <div className="h-full rounded-full bg-marigold transition-all" style={{ width: `${(known / pool.length) * 100}%` }} />
        </div>
        <span className="mt-2.5 flex items-center gap-1 text-sm font-medium text-navy">
          See if you're ready <Icon.Chevron className="h-4 w-4" />
        </span>
      </Link>

      {/* Missed last time */}
      {missed.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-xl font-semibold">Look at these again</h2>
          <p className="mt-1 text-sm text-ink-soft">You missed these last time. They come first in your flashcards.</p>
          <ul className="card mt-3 divide-y divide-line/70">
            {missed.map((q) => (
              <li key={q.n}>
                <Link href={`/questions/${q.n}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-paper-50">
                  <span className="qnum w-8 flex-none">{q.n}.</span>
                  <span className="min-w-0 flex-1 text-[15px] leading-snug">{q.q}</span>
                  <Icon.Chevron className="h-4 w-4 flex-none text-ink-faint" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!unlocked && (
        <Link href="/unlock" className="mt-8 flex items-center gap-4 rounded-2xl border border-marigold/40 bg-marigold-50 p-4 transition hover:border-marigold">
          <span className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-white text-marigold-dark">
            <Icon.Lock className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Unlock everything for {PRICE_LABEL}</span>
            <span className="block text-sm text-ink-soft">Amharic for every question, unlimited tests, the mock interview.</span>
          </span>
          <Icon.Chevron className="h-5 w-5 flex-none text-marigold-dark" />
        </Link>
      )}

      <div className="mt-6">
        <ShareButton />
      </div>
    </div>
  );
}

// ---------- New visitors ----------

function Welcome() {
  return (
    <>
      <section className="border-b border-line/70 bg-gradient-to-b from-marigold-50 to-paper">
        <div className="mx-auto grid max-w-5xl gap-10 px-4 pb-12 pt-8 sm:px-6 lg:grid-cols-[1.1fr,1fr] lg:items-center lg:pb-16 lg:pt-14">
          <div className="min-w-0">
            <p className="chip bg-white text-navy shadow-sm">2025 U.S. civics test · 128 questions</p>
            <T
              k="hero.title"
              as="h1"
              className="mt-4 block font-display text-[2.1rem] font-semibold leading-[1.1] tracking-tight sm:text-5xl"
              amClass="mt-3 text-xl !font-bold sm:text-2xl"
            />
            <T k="hero.body" as="p" className="mt-4 block max-w-[58ch] text-lg text-ink-soft" amClass="text-base" />
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/start" className="btn-primary px-7 text-lg">
                <T k="hero.cta" amClass="hidden" />
                <Icon.Arrow className="h-5 w-5" />
              </Link>
              <Link href="/questions" className="btn-quiet px-5 text-base">
                <T k="hero.secondary" amClass="hidden" />
              </Link>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
              {["Free to start", "No account needed", "Works on your phone"].map((x) => (
                <li key={x} className="flex items-center gap-1.5">
                  <Icon.Check className="h-4 w-4 text-good" />
                  {x}
                </li>
              ))}
            </ul>
          </div>

          {/* A real card, as the app shows it */}
          <div className="min-w-0">
            <div className="card relative mx-auto max-w-md overflow-hidden p-6 shadow-lift">
              <div aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-[repeating-linear-gradient(90deg,#1D3A6B_0_14px,#F2A71B_14px_28px)]" />
              <div className="flex items-center justify-between">
                <span className="qnum">Question {SAMPLE.n} of 128</span>
                <span className="chip bg-marigold-50 text-marigold-dark">★ 65/20</span>
              </div>
              <p className="mt-3 font-display q-text text-2xl font-semibold leading-snug">{SAMPLE.q}</p>
              <div className="mt-2">
                <QuestionAmharic n={SAMPLE.n} show="question" ignoreLock />
              </div>
              <div className="well mt-5 p-4">
                <p className="eyebrow">Official answers</p>
                <ul className="mt-2 space-y-1.5">
                  {SAMPLE.a.map((a) => (
                    <li key={a} className="flex items-start gap-2 text-[15px]">
                      <Icon.Check className="mt-0.5 h-4 w-4 flex-none text-good" />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <T k="home.how" as="h2" className="block font-display text-2xl font-semibold sm:text-3xl" amClass="text-lg !font-bold" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {FEATURES.map(([i, FeatureIcon]) => (
            <div key={i} className="card flex gap-4 p-5">
              <span className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-navy-50 text-navy">
                <FeatureIcon className="h-6 w-6" />
              </span>
              <div className="min-w-0">
                <T k={`home.f${i}`} as="h3" className="block font-display text-lg font-semibold leading-snug" amClass="text-base !font-bold" />
                <T k={`home.f${i}b`} as="p" className="mt-1.5 block text-sm text-ink-soft" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-4 sm:px-6">
        <h2 className="font-display text-2xl font-semibold sm:text-3xl">Free to start. Unlock when you're ready.</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="card p-6">
            <p className="eyebrow">Free</p>
            <p className="mt-1 font-display text-3xl font-semibold">$0</p>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {["All 128 questions and official answers", "Flashcards, read out loud", "Amharic help for questions 1 to 15", "One practice test"].map((x) => (
                <li key={x} className="flex items-start gap-2">
                  <Icon.Check className="mt-0.5 h-4 w-4 flex-none text-good" />
                  {x}
                </li>
              ))}
            </ul>
            <Link href="/start" className="btn-quiet mt-6 w-full text-base">
              <T k="hero.cta" amClass="hidden" />
            </Link>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-navy p-6 text-white shadow-lift">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-marigold">Unlocked</p>
            <p className="mt-1 font-display text-3xl font-semibold">
              {PRICE_LABEL} <span className="text-base font-normal text-white/70">once, no subscription</span>
            </p>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {["Amharic help for every question", "Unlimited practice tests", "Spoken mock interview", "Readiness score", `${REFUND_DAYS}-day refund if you're not happy`].map((x) => (
                <li key={x} className="flex items-start gap-2">
                  <Icon.Check className="mt-0.5 h-4 w-4 flex-none text-marigold" />
                  {x}
                </li>
              ))}
            </ul>
            <Link href="/unlock" className="btn-accent mt-6 w-full">See unlock options</Link>
          </div>
        </div>
      </section>
    </>
  );
}
