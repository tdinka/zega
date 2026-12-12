"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { QuestionAmharic, T } from "./Amharic";
import AnswerList from "./AnswerList";
import { Icon } from "./Icons";
import ShareButton from "./ShareButton";
import Ring from "./Ring";
import { TEST_INFO, type Question } from "@/lib/content";
import { buildTest, canChoose, choicesFor, grade, verdict, type Asked } from "@/lib/quiz";
import { canListen, canSpeak, listenOnce, speak, stopSpeaking } from "@/lib/speech";
import { FREE_TESTS, isUnlocked, logAnswer, useStore } from "@/lib/store";

type Mode = "practice" | "interview";
type Phase = "intro" | "asking" | "feedback" | "done";

function Mic({ onHeard, disabled }: { onHeard: (text: string) => void; disabled?: boolean }) {
  const [listening, setListening] = useState(false);
  const [partial, setPartial] = useState("");
  const [error, setError] = useState<string | null>(null);
  const stopRef = useRef<() => void>(() => {});

  async function start() {
    setError(null);
    setPartial("");
    setListening(true);
    stopSpeaking();
    const { result, stop } = listenOnce(setPartial);
    stopRef.current = stop;
    try {
      const heard = await result;
      if (heard.replace(/\|/g, "").trim()) onHeard(heard);
      else setError("We didn't catch that. Try again, or type your answer.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Listening stopped.");
    } finally {
      setListening(false);
    }
  }

  if (!canListen()) return null;
  return (
    <div>
      <button
        type="button"
        disabled={disabled}
        onClick={() => (listening ? stopRef.current() : start())}
        className={`flex min-h-[4.5rem] w-full items-center justify-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-lg font-semibold transition active:scale-[0.99] ${
          listening ? "border-wrong bg-wrong-50 text-wrong" : "border-navy bg-navy text-white hover:bg-navy-dark"
        }`}
      >
        <span className={`flex h-11 w-11 flex-none items-center justify-center rounded-full ${listening ? "animate-pulse bg-wrong text-white" : "bg-white/15"}`}>
          <Icon.Mic className="h-6 w-6" />
        </span>
        <span>{listening ? "Listening… tap when you're done" : <T k="interview.mic" amClass="text-xs font-normal !text-white/80" />}</span>
      </button>
      {partial && listening && <p className="mt-2 text-sm italic text-ink-soft">“{partial}”</p>}
      {error && <p role="alert" className="mt-2 text-sm text-wrong">{error}</p>}
    </div>
  );
}

export default function TestRunner({ mode }: { mode: Mode }) {
  const [store, update, ready] = useStore();
  const { test, place, mine, speechRate } = store.settings;
  const info = TEST_INFO[test];
  const unlocked = ready && isUnlocked(store);
  const locked = ready && !unlocked && (mode === "interview" || store.freeTestsUsed >= FREE_TESTS);

  const [phase, setPhase] = useState<Phase>("intro");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [skipped, setSkipped] = useState<number[]>([]);
  const [asked, setAsked] = useState<Asked[]>([]);
  const [how, setHow] = useState<"choose" | "say">(mode === "interview" ? "say" : "choose");
  const [typed, setTyped] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [choices, setChoices] = useState<{ options: string[]; correct: string[] } | null>(null);
  const [last, setLast] = useState<{ correct: boolean; said: string } | null>(null);
  const [stopReason, setStopReason] = useState<"passed" | "failed" | null>(null);

  const q = questions[asked.length];
  const choosing = mode === "practice" && how === "choose" && q && canChoose(q);

  useEffect(() => {
    if (q && choosing) setChoices(choicesFor(q));
  }, [q?.n, choosing]); // eslint-disable-line react-hooks/exhaustive-deps

  // The officer reads each new question aloud in interview mode.
  useEffect(() => {
    if (mode === "interview" && phase === "asking" && q) void speak(q.q, speechRate);
  }, [mode, phase, q?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => stopSpeaking, []);

  function begin() {
    const t = buildTest(test, place, mine);
    setQuestions(t.questions);
    setSkipped(t.skipped);
    setAsked([]);
    setLast(null);
    setStopReason(null);
    setPhase("asking");
    if (!unlocked && mode === "practice") update((s) => ({ ...s, freeTestsUsed: s.freeTestsUsed + 1 }));
  }

  function submit(said: string) {
    if (!q || !said.trim()) return;
    const result = grade(q, said, place, mine);
    const shown = said.split(" | ")[0];
    const next = [...asked, { n: q.n, said: shown, correct: result.correct }];
    setAsked(next);
    setTyped("");
    setPicked([]);
    setLast({ correct: result.correct, said: shown });
    // Learning from the test: a miss sends the flashcard back to the start.
    update((s) =>
      logAnswer({
        ...s,
        boxes: { ...s.boxes, [q.n]: result.correct ? Math.min(5, (s.boxes[q.n] ?? 1) + 1) : 1 },
      }),
    );
    const v = verdict(test, next);
    if (v !== "continue") {
      setStopReason(v);
      update((s) => ({
        ...s,
        tests: [
          ...s.tests,
          { at: new Date().toISOString(), test, mode, correct: next.filter((a) => a.correct).length, wrong: next.filter((a) => !a.correct).length, passed: v === "passed" },
        ].slice(-50),
      }));
    }
    if (mode === "practice") setPhase("feedback");
    else if (v !== "continue") finish();
  }

  function finish() {
    stopSpeaking();
    setPhase("done");
  }

  function nextQuestion() {
    if (stopReason) finish();
    else setPhase("asking");
  }

  const right = asked.filter((a) => a.correct).length;
  const wrong = asked.length - right;

  if (!ready) return <div className="page text-ink-soft">Loading…</div>;

  // ---------- Intro ----------
  if (phase === "intro") {
    return (
      <div className="page">
        {/* Practice test and mock interview are two kinds of the same thing: switch here. */}
        <div className="grid grid-cols-2 rounded-xl bg-paper-200 p-1 text-sm">
          {(
            [
              ["practice", "/practice", "test.title", Icon.Test],
              ["interview", "/interview", "interview.title", Icon.Mic],
            ] as const
          ).map(([m, href, k, TabIcon]) => (
            <Link
              key={m}
              href={href}
              aria-current={mode === m ? "page" : undefined}
              className={`flex min-h-[2.75rem] items-center justify-center gap-2 rounded-lg px-2 text-center font-semibold transition ${mode === m ? "bg-white text-navy shadow-sm" : "text-ink-soft hover:text-ink"}`}
            >
              <TabIcon className="h-5 w-5 flex-none" />
              <T k={k} amClass="hidden" />
            </Link>
          ))}
        </div>

        <T k={mode === "practice" ? "test.title" : "interview.title"} as="h1" className="page-title mt-6" amClass="text-base !font-bold" />
        <p className="mt-2 text-ink-soft">
          {mode === "practice"
            ? "Check what you know. You see right away if each answer is right."
            : "Like the real thing: listen to the question and answer out loud."}
        </p>

        <div className="card mt-5 p-5 sm:p-6">
          {/* Locked: say so first, so the way forward isn't hidden below the fold on phones. */}
          {locked && (
            <div className="mb-5 rounded-xl border border-marigold/40 bg-marigold-50 p-4">
              <p className="flex items-center gap-2 font-semibold">
                <Icon.Lock className="h-5 w-5 flex-none text-marigold-dark" />
                {mode === "interview" ? "The mock interview is part of the unlocked version." : "You've used your free practice test."}
              </p>
              <p className="mt-1 text-sm text-ink-soft">Unlock once for unlimited tests, the spoken interview and Amharic help for every question.</p>
              <Link href="/unlock" className="btn-primary mt-3 w-full sm:w-auto">See unlock options</Link>
              <p className="mt-3 text-sm">
                <Link href="/unlock#code" className="underline">Already paid? Enter your unlock code</Link>
              </p>
            </div>
          )}
          {mode === "interview" && <T k="interview.intro" as="p" className="mb-4 block text-ink" amClass="text-sm" />}
          <dl className="grid grid-cols-3 gap-2.5 text-center">
            {[
              [info.asked, "questions at most", "text-navy"],
              [info.toPass, "right answers to pass", "text-good"],
              [info.toFail, "wrong answers end it", "text-wrong"],
            ].map(([num, label, color]) => (
              <div key={String(label)} className="well px-2 py-3.5">
                <dt className="sr-only">{label}</dt>
                <dd className={`font-display text-4xl font-semibold tabular-nums ${color}`}>{num}</dd>
                <dd className="mt-1 text-xs leading-tight text-ink-soft">{label}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-ink-soft">
            {test === "standard" ? "2025 test: questions come from all 128." : "65/20 test: questions come from the 20 starred ones."}{" "}
            Like the real interview, it ends as soon as you pass or can no longer pass.{" "}
            <Link href="/start" className="underline">Change test</Link>
          </p>
          {mode === "interview" && (!canSpeak() || !canListen()) && (
            <p className="mt-3 rounded-xl bg-marigold-50 p-3 text-sm">
              {canListen() ? "" : "This browser can't listen to spoken answers, so you'll type them. "}
              {canSpeak() ? "" : "This browser can't read questions aloud, so they'll appear on screen. "}
              Chrome, Edge and Safari support both.
            </p>
          )}

          {locked ? (
            <Link href="/unlock" className="btn-primary mt-6 w-full text-lg">See unlock options</Link>
          ) : (
            <button type="button" className="btn-primary mt-6 w-full text-lg" onClick={begin}>
              <T k={mode === "practice" ? "test.start" : "interview.start"} amClass="hidden" />
              <Icon.Arrow className="h-5 w-5" />
            </button>
          )}
          {!unlocked && mode === "practice" && !locked && <p className="mt-3 text-center text-xs text-ink-faint">Free version: 1 practice test.</p>}
        </div>
      </div>
    );
  }

  // ---------- Results ----------
  if (phase === "done") {
    const passed = stopReason === "passed";
    return (
      <div className="page rise">
        <div className="card overflow-hidden">
          <div className={`flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:gap-5 sm:p-7 sm:text-left ${passed ? "bg-good-50" : "bg-wrong-50"}`}>
            <Ring value={asked.length ? right / asked.length : 0} size={96} stroke={9} track="rgba(19,33,58,0.1)" color={passed ? "#1E7B4F" : "#B3261E"}>
              <span className="font-display text-2xl font-semibold tabular-nums leading-none">
                {right}
                <span className="text-base text-ink-soft">/{asked.length}</span>
              </span>
              <span className="mt-0.5 text-[11px] text-ink-soft">right</span>
            </Ring>
            <div className="min-w-0 flex-1">
              <T k={passed ? "test.passed" : "test.failed"} as="h1" className={`block font-display text-2xl font-semibold leading-tight sm:text-3xl ${passed ? "text-good" : "text-wrong"}`} amClass="text-base !font-bold" />
              <p className="mt-2 text-sm text-ink">
                {right} right, {wrong} wrong, out of {asked.length} question{asked.length === 1 ? "" : "s"} asked.
                {passed ? ` The officer would stop here: you needed ${info.toPass}.` : ` ${info.toPass} right answers are needed to pass.`}
              </p>
            </div>
          </div>
          <ol className="divide-y divide-line/70">
            {asked.map((a) => {
              const qq = questions.find((x) => x.n === a.n)!;
              return (
                <li key={a.n} className="p-5">
                  <div className="flex items-start gap-3">
                    <span className={`mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full text-white ${a.correct ? "bg-good" : "bg-wrong"}`} aria-label={a.correct ? "Right" : "Wrong"}>
                      {a.correct ? <Icon.Check className="h-4 w-4" /> : <Icon.X className="h-4 w-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-snug"><span className="qnum mr-1">{qq.n}.</span>{qq.q}</p>
                      <p className="mt-1 text-sm text-ink-soft">You said: “{a.said}”</p>
                      {!a.correct && (
                        <div className="well mt-3 p-3.5">
                          <AnswerList q={qq} />
                          <div className="mt-2"><QuestionAmharic n={qq.n} show="help" /></div>
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button type="button" className="btn-primary text-lg sm:text-base" onClick={() => setPhase("intro")}><T k="test.again" amClass="hidden" /></button>
          <Link href="/study" className="btn-quiet text-base sm:text-sm">Back to flashcards</Link>
          <Link href="/progress" className="btn-quiet text-base sm:text-sm">See my progress</Link>
        </div>
        {passed && (
          <div className="mt-3">
            <ShareButton />
          </div>
        )}
      </div>
    );
  }

  // ---------- Asking / feedback ----------
  if (!q && phase === "asking") return null;
  const current = phase === "feedback" ? questions[asked.length - 1] : q;
  const need = current.count ?? 1;

  return (
    <div className="page">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-semibold">Question {Math.min(asked.length + (phase === "feedback" ? 0 : 1), info.asked)} <span className="font-normal text-ink-soft">of up to {info.asked}</span></span>
        <span className="flex items-center gap-2 tabular-nums">
          <span className="chip bg-good-50 text-good"><Icon.Check className="h-3.5 w-3.5" />{right}</span>
          <span className="chip bg-wrong-50 text-wrong"><Icon.X className="h-3.5 w-3.5" />{wrong}</span>
        </span>
      </div>
      <div className="mt-2.5 flex gap-1" aria-hidden>
        {Array.from({ length: info.asked }, (_, k) => (
          <span key={k} className={`h-2 flex-1 rounded-full ${k < asked.length ? (asked[k].correct ? "bg-good" : "bg-wrong") : "bg-paper-200"}`} />
        ))}
      </div>
      {skipped.length > 0 && asked.length === 0 && (
        <p className="mt-3 text-xs text-ink-faint">
          Questions {skipped.join(", ")} are left out until you add your own answers in <Link href="/start" className="underline">Settings</Link>.
        </p>
      )}

      <div key={`${current.n}-${phase}`} className="card rise mt-5 p-5 sm:p-7">
        <span className="qnum">Question {current.n}</span>
        {mode === "interview" && phase === "asking" ? (
          <div className="mt-3 flex items-start gap-3">
            <p className="min-w-0 flex-1 font-display q-text text-2xl font-semibold leading-snug">{current.q}</p>
            {canSpeak() && (
              <button type="button" className="icon-btn" onClick={() => speak(current.q, speechRate * 0.9)} aria-label="Repeat the question">
                <Icon.Speaker className="h-5 w-5" />
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="mt-3 font-display q-text text-2xl font-semibold leading-snug">{current.q}</p>
            <div className="mt-2"><QuestionAmharic n={current.n} show="question" /></div>
          </>
        )}
        {need > 1 && phase === "asking" && <p className="chip mt-3 bg-navy-50 text-navy">Give {need} answers</p>}

        {phase === "asking" && (
          <div className="mt-6">
            {mode === "practice" && canChoose(current) && (
              <div className="mb-4 grid grid-cols-2 rounded-xl bg-paper-200 p-1 text-sm" role="tablist">
                {(["choose", "say"] as const).map((h) => (
                  <button
                    key={h}
                    type="button"
                    role="tab"
                    aria-selected={how === h}
                    onClick={() => setHow(h)}
                    className={`min-h-[2.5rem] rounded-lg px-3 py-1.5 font-semibold transition ${how === h ? "bg-white text-navy shadow-sm" : "text-ink-soft"}`}
                  >
                    <T k={h === "choose" ? "test.choose" : "test.say"} amClass="hidden" />
                  </button>
                ))}
              </div>
            )}

            {choosing && choices ? (
              <div>
                <div className="grid gap-2.5">
                  {choices.options.map((o, idx) => {
                    const on = picked.includes(o);
                    return (
                      <button
                        key={o}
                        type="button"
                        aria-pressed={on}
                        onClick={() =>
                          setPicked((p) => (need === 1 ? [o] : on ? p.filter((x) => x !== o) : p.length < need ? [...p, o] : p))
                        }
                        className={`flex min-h-[3.5rem] items-center gap-3 rounded-xl border-2 px-3.5 py-3 text-left text-base transition active:scale-[0.99] ${on ? "border-navy bg-navy-50" : "border-line bg-white hover:border-ink-faint"}`}
                      >
                        <span className={`flex h-8 w-8 flex-none items-center justify-center rounded-full text-sm font-semibold ${on ? "bg-navy text-white" : "bg-paper text-ink-soft"}`}>
                          {on ? <Icon.Check className="h-4 w-4" /> : String.fromCharCode(65 + idx)}
                        </span>
                        <span className="min-w-0 flex-1 leading-snug">{o}</span>
                      </button>
                    );
                  })}
                </div>
                {/* Stays in view above the phone tab bar, so there's no hunting for it after picking. */}
                <div className="sticky bottom-[calc(env(safe-area-inset-bottom,0px)+4.25rem)] -mx-5 -mb-5 mt-2 rounded-b-2xl bg-white/95 px-5 pb-5 pt-3 backdrop-blur sm:-mx-7 sm:-mb-7 sm:px-7 sm:pb-7 md:bottom-0">
                  <button type="button" className="btn-primary w-full text-lg" disabled={picked.length !== need} onClick={() => submit(picked.join(", "))}>
                    <T k="test.check" amClass="hidden" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <Mic onHeard={(t) => submit(t)} />
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submit(typed);
                  }}
                  className="flex gap-2"
                >
                  <label htmlFor="typed" className="sr-only">Your answer</label>
                  <input
                    id="typed"
                    className="field min-w-0 flex-1"
                    autoComplete="off"
                    autoCapitalize="off"
                    placeholder={canListen() ? "…or type your answer in English" : "Type your answer in English"}
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                  />
                  <button type="submit" className="btn-primary px-4" disabled={!typed.trim()}>
                    {mode === "interview" ? "Answer" : "Check"}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {phase === "feedback" && last && (
          <div className="mt-5">
            <div className={`flex items-start gap-3 rounded-xl p-4 ${last.correct ? "bg-good-50" : "bg-wrong-50"}`}>
              <span className={`flex h-9 w-9 flex-none items-center justify-center rounded-full text-white ${last.correct ? "bg-good" : "bg-wrong"}`}>
                {last.correct ? <Icon.Check className="h-5 w-5" /> : <Icon.X className="h-5 w-5" />}
              </span>
              <div className="min-w-0">
                <T k={last.correct ? "test.right" : "test.wrong"} className={`block text-lg font-semibold leading-tight ${last.correct ? "text-good" : "text-wrong"}`} amClass="text-sm font-normal" />
                <p className="mt-1 text-sm text-ink-soft">You said: “{last.said}”</p>
              </div>
            </div>
            <div className="well mt-4 p-4">
              <AnswerList q={current} />
              <div className="mt-3"><QuestionAmharic n={current.n} show="help" /></div>
            </div>
            <button type="button" className="btn-primary mt-5 w-full text-lg" onClick={nextQuestion}>
              {stopReason ? "See results" : <T k="test.next" amClass="hidden" />}
              <Icon.Arrow className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>

      <button type="button" onClick={finish} className="mx-auto mt-5 block text-sm text-ink-soft underline">End this test</button>
    </div>
  );
}
