"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { QuestionAmharic, T } from "@/components/Amharic";
import AnswerList from "@/components/AnswerList";
import { Icon } from "@/components/Icons";
import { QUESTIONS, SECTIONS, SOURCE } from "@/lib/content";

export default function Questions() {
  const [query, setQuery] = useState("");
  const [starOnly, setStarOnly] = useState(false);
  const q = query.trim().toLowerCase();

  const visible = useMemo(
    () =>
      QUESTIONS.filter(
        (x) => (!starOnly || x.star) && (!q || x.q.toLowerCase().includes(q) || x.a.some((a) => a.toLowerCase().includes(q)) || String(x.n) === q),
      ),
    [q, starOnly],
  );

  return (
    <div className="page">
      <T k="questions.title" as="h1" className="page-title" amClass="text-base !font-bold" />
      <T k="questions.intro" as="p" className="mt-3 block text-ink-soft" amClass="text-sm" />
      <p className="mt-2 text-sm text-ink-soft">
        From the official USCIS list ({SOURCE.form}). {SOURCE.appliesTo}.
      </p>
      <p className="mt-2 text-sm">
        <Link href="/amharic" className="font-medium text-navy underline">See all 128 questions in Amharic</Link>
      </p>

      <div className="sticky top-[calc(env(safe-area-inset-top,0px)+57px)] z-10 -mx-4 mt-5 flex items-center gap-2 bg-paper/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="relative min-w-0 flex-1">
          <Icon.Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" />
          <label htmlFor="search" className="sr-only">Search questions or answers</label>
          <input
            id="search"
            type="search"
            className="field pl-11"
            placeholder="Search questions or answers"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <label
          className={`flex min-h-[3rem] flex-none cursor-pointer items-center gap-1.5 rounded-xl border-2 px-3 text-sm font-semibold transition ${starOnly ? "border-marigold bg-marigold-50 text-marigold-dark" : "border-line bg-white text-ink-soft"}`}
        >
          <input id="star-only" type="checkbox" className="sr-only" checked={starOnly} onChange={(e) => setStarOnly(e.target.checked)} />
          <span aria-hidden>★</span> 65/20
          <span className="sr-only"> questions only</span>
        </label>
      </div>
      <p className="mt-1 text-xs text-ink-faint" aria-live="polite">
        {visible.length === QUESTIONS.length ? "Tap a question to see its answer." : `${visible.length} question${visible.length === 1 ? "" : "s"} shown`}
      </p>

      {SECTIONS.map((section) => {
        const items = visible.filter((x) => x.n >= section.from && x.n <= section.to);
        if (!items.length) return null;
        return (
          <section key={section.id} className="mt-7">
            <p className="eyebrow">{section.group}</p>
            <h2 className="mt-1 font-display text-xl font-semibold">{section.title}</h2>
            <ol className="mt-3 space-y-2.5">
              {items.map((x) => (
                <li key={x.n} className="card">
                  <details className="group p-4 sm:p-5">
                    <summary className="flex cursor-pointer list-none gap-3 marker:hidden [&::-webkit-details-marker]:hidden">
                      <span className="qnum w-9 flex-none pt-0.5">{x.n}.{x.star && <span className="text-marigold-dark">★</span>}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium leading-snug">{x.q}</span>
                        <span className="mt-1 block text-sm">
                          <QuestionAmharic n={x.n} show="question" />
                        </span>
                      </span>
                      <Icon.Chevron className="mt-0.5 h-5 w-5 flex-none text-ink-faint transition-transform group-open:rotate-90" />
                    </summary>
                    <div className="mt-4 pl-12">
                      <AnswerList q={x} />
                      <div className="mt-3">
                        <QuestionAmharic n={x.n} show="help" />
                      </div>
                      <Link href={`/questions/${x.n}`} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-navy">
                        Open question {x.n} on its own page
                        <Icon.Chevron className="h-4 w-4" />
                      </Link>
                    </div>
                  </details>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
      {!visible.length && <p className="mt-10 text-center text-ink-soft">No questions match “{query}”.</p>}
    </div>
  );
}
