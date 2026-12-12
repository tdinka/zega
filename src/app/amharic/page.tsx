// learnzega.com/amharic: all 128 civics questions in Amharic on one public page, for people
// who search Google in Amharic. Each question links to its own page (answers + explanation).
// Every Amharic line here is one Tsega approved: the question translations in
// content/amharic-questions.json and screen texts from content/ui.json. Nothing new is written here.
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { AMHARIC, QUESTIONS, SECTIONS, SOURCE } from "@/lib/content";
import { showDrafts } from "@/lib/config";
import { approvedAmharic, pageMeta } from "@/lib/seo";

const TITLE_AM = approvedAmharic("seo.title"); // የአሜሪካ ዜግነት ፈተና ዝግጅት በአማርኛ
const ALL_AM = approvedAmharic("questions.title"); // ሁሉም 128 የሲቪክስ ጥያቄዎች
const INTRO_AM = approvedAmharic("questions.intro");
const BODY_AM = approvedAmharic("hero.body");
const CTA_AM = approvedAmharic("hero.cta");

export const metadata = pageMeta(
  `U.S. citizenship test questions in Amharic: all 128 (2025 test)${TITLE_AM ? ` · ${TITLE_AM}` : ""}`,
  `All 128 questions of the 2025 U.S. citizenship civics test, translated into Amharic and reviewed by a native speaker, with the official English answers.${ALL_AM ? ` ${ALL_AM}።` : ""}`,
  "/amharic",
);

function amharicQuestion(n: number): string | null {
  const item = AMHARIC[String(n)];
  return item && (item.reviewed || showDrafts()) ? item.q : null;
}

export default function AmharicQuestions() {
  return (
    <article className="page">
      <nav className="flex flex-wrap items-center gap-1 text-sm text-ink-soft">
        <Link href="/questions" className="font-medium text-navy underline">All 128 questions</Link>
        <Icon.Chevron className="h-4 w-4 flex-none" />
        <span>In Amharic</span>
      </nav>

      <h1 className="page-title mt-4">
        U.S. citizenship test questions in Amharic
        {TITLE_AM && (
          <span lang="am" className="mt-1 block font-ethi text-xl font-bold leading-snug text-navy sm:text-2xl">{TITLE_AM}</span>
        )}
      </h1>
      {ALL_AM && (
        <p lang="am" className="mt-2 font-ethi text-lg font-bold text-navy">{ALL_AM}</p>
      )}

      <p className="mt-4 text-ink-soft">
        All 128 questions of the 2025 civics test in Amharic, next to the English the officer will use. Tap a question for its official answers and an Amharic explanation.
      </p>
      {INTRO_AM && (
        <p lang="am" className="mt-2.5 border-l-[3px] border-marigold pl-3 font-ethi leading-relaxed text-navy">{INTRO_AM}</p>
      )}
      {BODY_AM && (
        <p lang="am" className="mt-2.5 border-l-[3px] border-marigold pl-3 font-ethi leading-relaxed text-navy">{BODY_AM}</p>
      )}
      <p className="mt-3 text-sm text-ink-soft">
        From the official USCIS list ({SOURCE.form}). {SOURCE.appliesTo}. The test itself is in English, so practice saying the English answers.
      </p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Link href="/start" className="btn-primary">
          Start studying free
          {CTA_AM && <span lang="am" className="font-ethi text-sm font-normal text-white/85">{CTA_AM}</span>}
        </Link>
        <Link href="/practice" className="btn-quiet text-base sm:text-sm">Take a free practice test</Link>
      </div>

      {SECTIONS.map((section) => (
        <section key={section.id} className="mt-8">
          <p className="eyebrow">{section.group}</p>
          <h2 className="mt-1 font-display text-xl font-semibold">{section.title}</h2>
          <ol className="card mt-3 divide-y divide-line/70">
            {QUESTIONS.filter((q) => q.n >= section.from && q.n <= section.to).map((q) => {
              const am = amharicQuestion(q.n);
              return (
                <li key={q.n}>
                  <Link href={`/questions/${q.n}`} className="flex items-start gap-3 p-4 transition hover:bg-paper-50">
                    <span className="qnum w-9 flex-none pt-0.5">
                      {q.n}.{q.star && <span className="text-marigold-dark">★</span>}
                    </span>
                    <span className="min-w-0 flex-1">
                      {am && <span lang="am" className="block font-ethi text-[1.05rem] leading-relaxed text-navy">{am}</span>}
                      <span className={`block leading-snug ${am ? "mt-0.5 text-sm text-ink-soft" : "font-medium"}`}>{q.q}</span>
                    </span>
                    <Icon.Chevron className="mt-1 h-4 w-4 flex-none text-ink-faint" />
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <p className="mt-6 text-sm text-ink-soft">★ = also on the 65/20 test (age 65 or older with a green card for 20 years or more).</p>
    </article>
  );
}
