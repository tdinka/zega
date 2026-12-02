"use client";

import Link from "next/link";
import { T } from "@/components/Amharic";
import { Icon } from "@/components/Icons";
import Ring from "@/components/Ring";
import { poolFor, SECTIONS, TEST_INFO } from "@/lib/content";
import { isUnlocked, streakOf, useStore } from "@/lib/store";

export default function Progress() {
  const [store, update, ready] = useStore();
  if (!ready) return <div className="page text-ink-soft">Loading…</div>;

  const { test } = store.settings;
  const pool = poolFor(test);
  const box = (n: number) => store.boxes[n] ?? 1;
  const known = pool.filter((q) => box(q.n) >= 4).length;
  const recent = store.tests.filter((t) => t.test === test).slice(-3);
  const testScore = recent.length
    ? recent.reduce((s, t) => s + t.correct / Math.max(1, t.correct + t.wrong), 0) / recent.length
    : 0;
  // Readiness: 60% how many cards you know well, 40% your last three tests.
  const readiness = Math.round((known / pool.length) * 60 + testScore * 40);
  const lastPassed = recent.length > 0 && recent[recent.length - 1].passed;
  const verdict =
    readiness >= 85 && lastPassed
      ? ["You look ready.", "Keep doing a practice test every day until your interview."]
      : readiness >= 60
        ? ["Getting close.", "Focus on the sections below that aren't full yet."]
        : ["Keep going.", "Study a few flashcards every day, then try practice tests."];

  const taken = store.tests.filter((t) => t.test === test);
  const streak = streakOf(store);
  const missed = pool.filter((q) => store.boxes[q.n] === 1);

  return (
    <div className="page">
      <T k="progress.title" as="h1" className="page-title" amClass="text-base !font-bold" />
      <p className="mt-1 text-sm text-ink-soft">{TEST_INFO[test].label} · <Link href="/start" className="underline">Settings</Link></p>

      <div className="card mt-5 flex flex-col items-center gap-5 p-6 text-center sm:flex-row sm:text-left">
        <Ring value={readiness / 100} size={148} stroke={13}>
          <span className="font-display text-4xl font-semibold tabular-nums leading-none">{readiness}%</span>
          <span className="mt-1 text-xs text-ink-soft"><T k="progress.readiness" amClass="text-[10px]" /></span>
        </Ring>
        <div className="min-w-0">
          <p className="font-display text-2xl font-semibold">{verdict[0]}</p>
          <p className="mt-1 text-ink-soft">{verdict[1]}</p>
          {!isUnlocked(store) && <p className="mt-2 text-xs text-ink-faint">The readiness score is part of the unlocked version, shown here as a preview.</p>}
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-3 text-center">
        {(
          [
            [`${known}/${pool.length}`, "known well", Icon.Cards],
            [String(taken.length), taken.length === 1 ? "test taken" : "tests taken", Icon.Test],
            [String(streak), streak === 1 ? "day in a row" : "days in a row", Icon.Flame],
          ] as const
        ).map(([num, label, StatIcon]) => (
          <div key={label} className="card px-2 py-4">
            <StatIcon className="mx-auto h-5 w-5 text-marigold-dark" />
            <dd className="mt-1.5 font-display text-2xl font-semibold tabular-nums leading-none">{num}</dd>
            <dt className="mt-1 text-xs text-ink-soft">{label}</dt>
          </div>
        ))}
      </dl>

      <h2 className="mt-9 font-display text-xl font-semibold">By section</h2>
      <ul className="card mt-3 divide-y divide-line/70">
        {SECTIONS.map((s) => {
          const qs = pool.filter((q) => q.n >= s.from && q.n <= s.to);
          if (!qs.length) return null;
          const k = qs.filter((q) => box(q.n) >= 4).length;
          const full = k === qs.length;
          return (
            <li key={s.id} className="px-4 py-3.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0">
                  <span className="block text-xs text-ink-soft">{s.group}</span>
                  <span className="block font-medium leading-snug">{s.title}</span>
                </span>
                <span className={`flex flex-none items-center gap-1 text-sm tabular-nums ${full ? "font-semibold text-good" : "text-ink-soft"}`}>
                  {full && <Icon.Check className="h-4 w-4" />}
                  {k}/{qs.length}
                </span>
              </div>
              <div className="bar mt-2">
                <div className={`h-full rounded-full ${full ? "bg-good" : "bg-navy"}`} style={{ width: `${(k / qs.length) * 100}%` }} />
              </div>
            </li>
          );
        })}
      </ul>

      {missed.length > 0 && (
        <>
          <h2 className="mt-9 font-display text-xl font-semibold">Questions to look at again</h2>
          <p className="mt-1 text-sm text-ink-soft">You missed these last time.</p>
          <ul className="card mt-3 divide-y divide-line/70">
            {missed.slice(0, 8).map((q) => (
              <li key={q.n}>
                <Link href={`/questions/${q.n}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-paper-50">
                  <span className="qnum w-8 flex-none">{q.n}.</span>
                  <span className="min-w-0 flex-1 text-[15px] leading-snug">{q.q}</span>
                  <Icon.Chevron className="h-4 w-4 flex-none text-ink-faint" />
                </Link>
              </li>
            ))}
          </ul>
          {missed.length > 8 && <p className="mt-2 text-sm text-ink-soft">And {missed.length - 8} more. They come first in your flashcards.</p>}
        </>
      )}

      {recent.length > 0 && (
        <>
          <h2 className="mt-9 font-display text-xl font-semibold">Recent tests</h2>
          <ul className="card mt-3 divide-y divide-line/70">
            {taken.slice(-8).reverse().map((t) => (
              <li key={t.at} className="flex items-center gap-3 px-4 py-3.5 text-sm">
                <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-full text-white ${t.passed ? "bg-good" : "bg-wrong"}`}>
                  {t.passed ? <Icon.Check className="h-4 w-4" /> : <Icon.X className="h-4 w-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{t.mode === "interview" ? "Mock interview" : "Practice test"}</span>
                  <span className="block text-xs text-ink-soft">{new Date(t.at).toLocaleDateString()}</span>
                </span>
                <span className={`font-semibold tabular-nums ${t.passed ? "text-good" : "text-wrong"}`}>{t.passed ? "Passed" : "Not passed"} · {t.correct}/{t.correct + t.wrong}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <Link href="/study" className="btn-primary">Study flashcards</Link>
        <Link href="/practice" className="btn-quiet text-base sm:text-sm">Practice test</Link>
      </div>
      <div className="mt-8 border-t border-line/70 pt-5">
        <button
          type="button"
          className="text-sm font-medium text-wrong underline"
          onClick={() => {
            const box = document.getElementById("confirm-reset");
            if (box) box.hidden = !box.hidden;
          }}
        >
          Start over
        </button>
      </div>
      <div id="confirm-reset" hidden className="mt-3 rounded-xl border border-wrong/30 bg-wrong-50 p-4 text-sm">
        <p>Clear all flashcard progress and test history on this device?</p>
        <button type="button" className="btn-quiet mt-2 text-wrong" onClick={() => update((s) => ({ ...s, boxes: {}, tests: [], activity: {} }))}>
          Yes, clear my progress
        </button>
      </div>
      <p className="mt-6 text-xs text-ink-faint">Your progress is saved in this browser only. It won't move to another phone or computer.</p>
    </div>
  );
}
