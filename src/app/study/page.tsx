"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { QuestionAmharic, T } from "@/components/Amharic";
import AnswerList from "@/components/AnswerList";
import { Icon } from "@/components/Icons";
import { poolFor, sectionOf, shuffle, type Question } from "@/lib/content";
import { canSpeak, speak, stopSpeaking } from "@/lib/speech";
import { knownCount, logAnswer, useStore } from "@/lib/store";

const BOX_LABEL = ["", "New", "Learning", "Getting there", "Almost", "Solid"];
/** Cards per round. Short rounds are easier to finish, and each one ends with a small win. */
const ROUND = 10;

/**
 * Next cards: the ones you missed last time first (group 0), then new ones, then lowest box
 * first (what you know least). Shuffled within each group.
 */
function buildDeck(pool: Question[], boxes: Record<string, number>): Question[] {
  const byBox = new Map<number, Question[]>();
  for (const q of pool) {
    const b = boxes[q.n] === 1 ? 0 : (boxes[q.n] ?? 1);
    byBox.set(b, [...(byBox.get(b) ?? []), q]);
  }
  return [0, 1, 2, 3, 4, 5].flatMap((b) => shuffle(byBox.get(b) ?? []));
}

export default function Study() {
  const [store, update, ready] = useStore();
  const [deck, setDeck] = useState<Question[]>([]);
  const [i, setI] = useState(0);
  const [revealed, setRevealed] = useState(false);
  // This round: how many cards answered, and how many of those the learner knew.
  const [round, setRound] = useState({ done: 0, knew: 0 });
  const { test, speechRate } = store.settings;
  const pool = useMemo(() => poolFor(test), [test]);

  useEffect(() => {
    if (!ready) return;
    setDeck(buildDeck(pool, store.boxes));
    setI(0);
    setRevealed(false);
    setRound({ done: 0, knew: 0 });
    return stopSpeaking;
  }, [ready, pool]); // eslint-disable-line react-hooks/exhaustive-deps

  const q = deck[i];
  const solid = knownCount(store, pool.map((p) => p.n));
  const roundOver = round.done >= ROUND;

  function grade(knew: boolean) {
    if (!q) return;
    update((s) => {
      const cur = s.boxes[q.n] ?? 1;
      return logAnswer({ ...s, boxes: { ...s.boxes, [q.n]: knew ? Math.min(5, cur + 1) : 1 } });
    });
    setRound((r) => ({ done: r.done + 1, knew: r.knew + (knew ? 1 : 0) }));
    setRevealed(false);
    stopSpeaking();
    // Missed cards come back a few cards later in this session.
    if (!knew) setDeck((d) => [...d.slice(0, i + 4), q, ...d.slice(i + 4)]);
    setI((x) => x + 1);
  }

  function nextRound() {
    // Out of cards: build a fresh deck. Otherwise carry on where the deck is.
    if (!deck[i]) {
      setDeck(buildDeck(pool, store.boxes));
      setI(0);
    }
    setRound({ done: 0, knew: 0 });
  }

  if (!ready) return <div className="page text-ink-soft">Loading your cards…</div>;

  return (
    <div className="page">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <T k="study.title" as="h1" className="page-title" amClass="text-base !font-bold" />
          <p className="mt-1 text-sm text-ink-soft">
            {test === "standard" ? "2025 test, 128 questions" : "65/20 test, 20 starred questions"} ·{" "}
            <Link href="/start" className="underline">change</Link>
          </p>
        </div>
        <p className="flex-none text-right text-xs text-ink-soft">
          <span className="block font-display text-2xl font-semibold tabular-nums leading-none text-navy">
            {solid}
            <span className="text-base text-ink-faint">/{pool.length}</span>
          </span>
          known well
        </p>
      </div>

      {/* This round: one dot per card */}
      {!roundOver && q && (
        <div className="mt-5 flex items-center gap-3">
          <div className="flex flex-1 gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={ROUND} aria-valuenow={round.done} aria-label="Cards done this round">
            {Array.from({ length: ROUND }, (_, k) => (
              <span key={k} className={`h-2 flex-1 rounded-full transition-colors ${k < round.done ? "bg-marigold" : k === round.done ? "bg-navy/40" : "bg-paper-200"}`} />
            ))}
          </div>
          <span className="text-xs tabular-nums text-ink-soft">
            Card {round.done + 1} of {ROUND}
          </span>
        </div>
      )}

      {roundOver || !q ? (
        <div className="card rise mt-6 p-7 text-center sm:p-9">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-marigold-50 text-marigold-dark">
            <Icon.Star className="h-8 w-8" />
          </span>
          {q ? (
            <p className="mt-4 font-display text-2xl font-semibold">Round done!</p>
          ) : (
            <T k="study.done" as="p" className="mt-4 block font-display text-2xl font-semibold" amClass="text-base !font-bold" />
          )}
          <p className="mt-2 text-ink-soft">
            You knew <b className="text-ink">{round.knew}</b> of {round.done} cards.
            {round.done > round.knew ? " The ones you missed will come back first." : ""}
          </p>
          <div className="mt-7 flex flex-col gap-3">
            <button type="button" className="btn-primary w-full text-lg" onClick={nextRound}>
              {ROUND} more cards
              <Icon.Arrow className="h-5 w-5" />
            </button>
            <Link href="/practice" className="btn-quiet w-full text-base">Try a practice test</Link>
            <Link href="/" className="text-sm font-medium text-ink-soft underline">Done for now</Link>
          </div>
        </div>
      ) : (
        <div key={`${q.n}-${i}`} className="card rise mt-4">
          <div className="p-5 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <span className="qnum">
                Question {q.n} {q.star && <span className="ml-1 text-marigold-dark">★</span>}
              </span>
              {store.boxes[q.n] === 1 ? (
                <span className="chip bg-wrong-50 text-wrong">Missed last time</span>
              ) : (
                <span className="chip bg-paper text-ink-soft">{BOX_LABEL[store.boxes[q.n] ?? 1]}</span>
              )}
            </div>
            <div className="mt-4 flex items-start gap-3">
              <p className="min-w-0 flex-1 font-display q-text text-[1.6rem] font-semibold leading-snug sm:text-3xl">{q.q}</p>
              {canSpeak() && (
                <button type="button" className="icon-btn" onClick={() => speak(q.q, speechRate)} aria-label="Listen to the question">
                  <Icon.Speaker className="h-5 w-5" />
                </button>
              )}
            </div>
            <div className="mt-3 text-lg">
              <QuestionAmharic n={q.n} show="question" />
            </div>
            <p className="mt-4 text-xs text-ink-faint">{sectionOf(q.n).title}</p>
          </div>

          {!revealed ? (
            <div className="rounded-b-2xl border-t border-line/70 bg-paper-50 p-5 sm:px-7">
              <p className="mb-3 text-center text-sm text-ink-soft">Say the answer out loud, then check.</p>
              <button type="button" className="btn-primary w-full text-lg" onClick={() => setRevealed(true)}>
                <T k="study.reveal" amClass="hidden" />
              </button>
            </div>
          ) : (
            <div className="rise rounded-b-2xl border-t border-line/70 bg-paper-50 px-5 pt-5 sm:px-7">
              <div className="rounded-xl border border-line/70 bg-white p-4">
                <AnswerList q={q} />
                <div className="mt-3">
                  <QuestionAmharic n={q.n} show="help" />
                </div>
              </div>
              {/* Stays in view above the phone tab bar, however long the answer list is. */}
              <div className="sticky bottom-[calc(env(safe-area-inset-bottom,0px)+4.25rem)] -mx-5 mt-3 rounded-b-2xl bg-paper-50/95 px-5 pb-5 pt-3 backdrop-blur sm:-mx-7 sm:px-7 md:bottom-0">
              <p className="mb-2.5 text-center text-sm font-medium text-ink-soft">Did you know it?</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="flex min-h-[3.75rem] items-center justify-center gap-2 rounded-xl border-2 border-wrong/25 bg-white px-3 py-2 text-left font-semibold text-wrong transition hover:bg-wrong-50 active:scale-[0.98]"
                  onClick={() => grade(false)}
                >
                  <Icon.Refresh className="h-5 w-5 flex-none" />
                  <T k="study.notYet" amClass="text-xs !text-wrong/80" />
                </button>
                <button
                  type="button"
                  className="flex min-h-[3.75rem] items-center justify-center gap-2 rounded-xl border-2 border-good bg-good px-3 py-2 text-left font-semibold text-white transition hover:brightness-110 active:scale-[0.98]"
                  onClick={() => grade(true)}
                >
                  <Icon.Check className="h-5 w-5 flex-none" />
                  <T k="study.knew" amClass="text-xs !text-white/85" />
                </button>
              </div>
              </div>
            </div>
          )}
        </div>
      )}
      {!roundOver && q && <p className="mt-4 text-center text-xs text-ink-faint">Cards you miss come back sooner. Cards you know come back less often.</p>}
    </div>
  );
}
