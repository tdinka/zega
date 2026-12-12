// One public page per civics question (learnzega.com/questions/1 to /questions/128), so a
// search for a question can land right on its answer. Official wording only, unchanged.
// Amharic help is shown here for all 128 questions (Tsega's decision, Nov 21, 2026),
// but only Amharic she has approved, unless running in review mode.
import Link from "next/link";
import { notFound } from "next/navigation";
import AnswerList from "@/components/AnswerList";
import { Icon } from "@/components/Icons";
import { AMHARIC, OFFICIALS, QUESTIONS, sectionOf } from "@/lib/content";
import { showDrafts } from "@/lib/config";
import { pageMeta } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return QUESTIONS.map((q) => ({ n: String(q.n) }));
}

function find(n: string) {
  return QUESTIONS.find((q) => String(q.n) === n);
}

function amharicFor(n: number) {
  const item = AMHARIC[String(n)];
  return item && (item.reviewed || showDrafts()) ? item : null;
}

/** The official answers as one short line, for Google's description. */
function answerLine(n: number): string {
  const q = QUESTIONS.find((x) => x.n === n)!;
  if (q.kind === "state") return "The answer depends on where you live.";
  if (q.kind === "current" && q.official) return `Answer as of ${OFFICIALS.asOf}: ${OFFICIALS.officials[q.official].answers[0]}.`;
  const list = q.a.map((a) => a.replace(/[()]/g, "").replace(/\.$/, ""));
  let line = list[0];
  for (const a of list.slice(1)) {
    if (`${line}; ${a}`.length > 90) break;
    line = `${line}; ${a}`;
  }
  const more = line.length < list.join("; ").length;
  return `${q.count && q.count > 1 ? `Give ${q.count} answers. ` : ""}Answer${list.length > 1 ? "s" : ""}: ${line}${more ? "…" : "."}`;
}

export function generateMetadata({ params }: { params: { n: string } }) {
  const q = find(params.n);
  if (!q) return {};
  const am = AMHARIC[String(q.n)]?.reviewed ? AMHARIC[String(q.n)].q : null; // titles never carry drafts
  return pageMeta(
    `${q.q}${am ? ` · ${am}` : ""}`,
    `2025 U.S. citizenship civics test, question ${q.n} of 128. ${answerLine(q.n)} Explained in Amharic.`,
    `/questions/${q.n}`,
  );
}

export default function QuestionPage({ params }: { params: { n: string } }) {
  const q = find(params.n);
  if (!q) notFound();
  const section = sectionOf(q.n);
  const am = amharicFor(q.n);
  const prev = QUESTIONS.find((x) => x.n === q.n - 1);
  const next = QUESTIONS.find((x) => x.n === q.n + 1);

  // Other questions from the same section, so readers (and Google) can move around the topic.
  const related = QUESTIONS.filter((x) => x.n >= section.from && x.n <= section.to && x.n !== q.n)
    .sort((a, b) => Math.abs(a.n - q.n) - Math.abs(b.n - q.n))
    .slice(0, 6)
    .sort((a, b) => a.n - b.n);
  // The question and its official answers in the form search engines read (schema.org).
  const answers = q.kind === "current" && q.official ? OFFICIALS.officials[q.official].answers : q.a;
  const jsonLd =
    q.kind === "state"
      ? null
      : {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: q.q,
              acceptedAnswer: { "@type": "Answer", text: answers.join("; ") },
            },
          ],
        };

  return (
    <article className="page">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />}
      <nav className="flex flex-wrap items-center gap-1 text-sm text-ink-soft">
        <Link href="/questions" className="font-medium text-navy underline">All 128 questions</Link>
        <Icon.Chevron className="h-4 w-4 flex-none" />
        <span>{section.title}</span>
      </nav>

      <div className="card mt-5 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="qnum">Question {q.n} of 128 · {section.group}</p>
          {q.star && (
            <span className="chip bg-marigold-50 text-marigold-dark">★ Also on the 65/20 test</span>
          )}
        </div>
        <h1 className="mt-3 font-display q-text text-2xl font-semibold leading-snug sm:text-3xl">{q.q}</h1>
        {am && (
          <p lang="am" className="mt-2 font-ethi text-lg leading-relaxed text-navy">
            {am.q}
            {!am.reviewed && <Draft />}
          </p>
        )}

        <div className="well mt-6 p-4">
          <AnswerList q={q} />
        </div>

        {am && (
          <div className="mt-6">
            <h2 className="eyebrow">Explained in Amharic</h2>
            <p lang="am" className="mt-2 border-l-[3px] border-marigold pl-3 font-ethi leading-relaxed text-navy">
              {am.help}
              {!am.reviewed && <Draft />}
            </p>
          </div>
        )}
        <p className="mt-6 text-sm text-ink-soft">
          At the interview the officer asks in English, so practice saying the English answer out loud.
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Link href="/study" className="btn-primary">
          <Icon.Cards className="h-5 w-5" />
          Practice with flashcards
        </Link>
        <Link href="/practice" className="btn-quiet text-base sm:text-sm">Take a free practice test</Link>
      </div>

      {related.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-lg font-semibold">More questions on {section.title}</h2>
          <ul className="card mt-3 divide-y divide-line/70 text-sm">
            {related.map((x) => {
              const xam = amharicFor(x.n);
              return (
                <li key={x.n}>
                  <Link href={`/questions/${x.n}`} className="flex items-start gap-3 p-3.5 transition hover:bg-paper-50">
                    <span className="qnum w-8 flex-none">{x.n}.</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium leading-snug">{x.q}</span>
                      {xam && <span lang="am" className="mt-0.5 block font-ethi leading-relaxed text-navy">{xam.q}</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm">
            <Link href="/amharic" className="font-medium text-navy underline">All 128 questions in Amharic</Link>
          </p>
        </section>
      )}

      <nav className="mt-8 grid gap-3 text-sm sm:grid-cols-2">
        {prev ? (
          <Link href={`/questions/${prev.n}`} className="card block p-4 transition hover:border-navy/40">
            <span className="text-ink-faint">← Question {prev.n}</span>
            <span className="mt-0.5 block font-medium">{prev.q}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/questions/${next.n}`} className="card block p-4 transition hover:border-navy/40 sm:text-right">
            <span className="text-ink-faint">Question {next.n} →</span>
            <span className="mt-0.5 block font-medium">{next.q}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}

function Draft() {
  return (
    <span className="ml-1.5 inline-block rounded bg-marigold-50 px-1 align-middle font-sans text-[10px] font-semibold uppercase tracking-wide text-marigold-dark">
      draft
    </span>
  );
}
