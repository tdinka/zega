"use client";
// Study progress lives in the learner's own browser (no account needed).
// Every read and write is wrapped so a private window or blocked storage
// never breaks the app; it just won't remember between visits.

import { useCallback, useEffect, useState } from "react";
import type { MyAnswers, TestKind } from "./content";

export type Settings = {
  test: TestKind;
  place?: string; // state or territory code, e.g. "VA"
  mine: MyAnswers; // their own senator / representative / governor
  amharic: boolean; // show Amharic help
  speechRate: number; // 0.7 – 1.1 for the read-aloud voice
};

export type TestRecord = {
  at: string;
  test: TestKind;
  mode: "practice" | "interview";
  correct: number;
  wrong: number;
  passed: boolean;
};

export type Store = {
  settings: Settings;
  boxes: Record<string, number>; // flashcard box per question number, 1 (new) to 5 (solid)
  tests: TestRecord[];
  unlock?: { code: string; checkedAt: string };
  freeTestsUsed: number;
  onboarded: boolean;
  /** Questions answered per day (flashcards and tests), keyed "2026-12-02". Drives the daily goal and streak. */
  activity?: Record<string, number>;
};

const KEY = "zega.v1";
const DEFAULT: Store = {
  settings: { test: "standard", mine: {}, amharic: true, speechRate: 0.9 },
  boxes: {},
  tests: [],
  freeTestsUsed: 0,
  onboarded: false,
};

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT, ...parsed, settings: { ...DEFAULT.settings, ...parsed.settings } };
  } catch {
    return DEFAULT;
  }
}

function write(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage blocked: keep going in memory */
  }
}

const listeners = new Set<(s: Store) => void>();
let memory: Store | null = null;

export function getStore(): Store {
  if (!memory) memory = typeof window === "undefined" ? DEFAULT : read();
  return memory;
}

export function updateStore(fn: (s: Store) => Store) {
  memory = fn(getStore());
  write(memory);
  listeners.forEach((l) => l(memory!));
}

/** React hook: the store plus a ready flag (false during the first server render). */
export function useStore(): [Store, (fn: (s: Store) => Store) => void, boolean] {
  const [state, setState] = useState<Store>(DEFAULT);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setState(getStore());
    setReady(true);
    listeners.add(setState);
    return () => {
      listeners.delete(setState);
    };
  }, []);
  const update = useCallback((fn: (s: Store) => Store) => updateStore(fn), []);
  return [state, update, ready];
}

export const isUnlocked = (s: Store) => Boolean(s.unlock?.code);

/** Questions to answer each day to keep the streak going. Small on purpose: easy to do after work. */
export const DAILY_GOAL = 10;

/** The learner's own calendar day, as "2026-12-02". */
export function dayKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Count one answered question for today (keeps the last 120 days). */
export function logAnswer(s: Store): Store {
  const key = dayKey();
  const activity = { ...(s.activity ?? {}), [key]: (s.activity?.[key] ?? 0) + 1 };
  const keep = Object.keys(activity).sort().slice(-120);
  return { ...s, activity: Object.fromEntries(keep.map((k) => [k, activity[k]])) };
}

export const answeredToday = (s: Store) => s.activity?.[dayKey()] ?? 0;

/** Days in a row with at least one answer, counting today or (if today is still empty) up to yesterday. */
export function streakOf(s: Store): number {
  const activity = s.activity ?? {};
  const d = new Date();
  if (!activity[dayKey(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (activity[dayKey(d)]) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** How many of these questions the learner knows well (flashcard box 4 or 5). */
export const knownCount = (s: Store, ns: number[]) => ns.filter((n) => (s.boxes[n] ?? 1) >= 4).length;
export const FREE_TESTS = 1;
