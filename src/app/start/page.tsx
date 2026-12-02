"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { T } from "@/components/Amharic";
import { Icon } from "@/components/Icons";
import { PLACES, TEST_INFO, type TestKind } from "@/lib/content";
import { useStore, type Settings } from "@/lib/store";

const LOOKUPS = [
  ["senator", "start.senator", "https://www.senate.gov/senators/senators-contact.htm", "Find your senators on senate.gov"],
  ["representative", "start.rep", "https://www.house.gov/representatives/find-your-representative", "Find your representative on house.gov"],
  ["governor", "start.governor", "https://www.usa.gov/state-governor", "Find your governor on usa.gov"],
] as const;

export default function Start() {
  const router = useRouter();
  const [store, update, ready] = useStore();
  const [s, setS] = useState<Settings>(store.settings);
  useEffect(() => {
    if (ready) setS(store.settings);
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const place = PLACES.find((p) => p.code === s.place);
  const needsLookup = (field: string) => {
    if (!place || place.type === "state") return true;
    if (field === "governor") return place.type !== "dc";
    if (field === "senator") return false;
    return true; // territories have a delegate or resident commissioner
  };

  function save(e: React.FormEvent) {
    e.preventDefault();
    update((st) => ({ ...st, settings: s, onboarded: true }));
    router.push("/study");
  }

  return (
    <form onSubmit={save} className="page">
      <T k="start.title" as="h1" className="page-title" amClass="text-lg !font-bold" />
      <p className="mt-2 text-sm text-ink-soft">Three short steps. You can change these any time from the gear at the top.</p>

      <fieldset className="card mt-6 p-5 sm:p-6">
        <legend className="sr-only">Which test will you take?</legend>
        <StepTitle n={1}><T k="start.test" /></StepTitle>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(["standard", "sixtyFiveTwenty"] as TestKind[]).map((kind) => (
            <label
              key={kind}
              className={`relative cursor-pointer rounded-xl border-2 p-4 transition ${s.test === kind ? "border-navy bg-navy-50/60" : "border-line bg-white hover:border-ink-faint"}`}
            >
              <input
                type="radio"
                name="test"
                id={`test-${kind}`}
                className="sr-only"
                checked={s.test === kind}
                onChange={() => setS({ ...s, test: kind })}
              />
              <span
                aria-hidden
                className={`absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full border-2 ${s.test === kind ? "border-navy bg-navy text-white" : "border-line bg-white text-transparent"}`}
              >
                <Icon.Check className="h-3.5 w-3.5" />
              </span>
              <T k={kind === "standard" ? "start.standard" : "start.6520"} className="block pr-8 font-semibold" amClass="text-sm" />
              <T k={kind === "standard" ? "start.standardNote" : "start.6520Note"} className="mt-1 block text-sm text-ink-soft" />
              <span className="mt-2 block text-xs text-ink-faint">
                {TEST_INFO[kind].pool} questions to study · {TEST_INFO[kind].toPass} of {TEST_INFO[kind].asked} to pass
              </span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-xs text-ink-faint">
          Filed your N-400 before October 20, 2025? You'll take the older 2008 test, which Zega doesn't cover yet.
        </p>
      </fieldset>

      <div className="card mt-4 p-5 sm:p-6">
        <StepTitle n={2}><label htmlFor="place"><T k="start.place" /></label></StepTitle>
        <p className="mt-1 pl-11 text-sm text-ink-soft">Some answers, like your state's capital, depend on it.</p>
        <select id="place" className="field mt-4" value={s.place ?? ""} onChange={(e) => setS({ ...s, place: e.target.value || undefined })}>
          <option value="">Choose your state or territory</option>
          {PLACES.map((p) => (
            <option key={p.code} value={p.code}>{p.name}</option>
          ))}
        </select>
      </div>

      <fieldset className="card mt-4 p-5 sm:p-6">
        <legend className="sr-only">Your own answers</legend>
        <StepTitle n={3}><T k="start.mine" /></StepTitle>
        <T k="start.mineNote" as="p" className="mt-1 block pl-11 text-sm text-ink-soft" />
        <p className="mt-1 pl-11 text-xs text-ink-faint">You can skip this now and fill it in later.</p>
        <div className="mt-4 space-y-4">
          {LOOKUPS.filter(([field]) => needsLookup(field)).map(([field, k, href, linkText]) => (
            <div key={field}>
              <label htmlFor={`mine-${field}`} className="block text-sm font-medium"><T k={k} amClass="text-xs" /></label>
              <input
                id={`mine-${field}`}
                className="field mt-1.5"
                autoComplete="off"
                value={s.mine[field] ?? ""}
                onChange={(e) => setS({ ...s, mine: { ...s.mine, [field]: e.target.value } })}
                placeholder={field === "governor" ? "e.g. the governor's full name" : "Full name"}
              />
              <a href={href} target="_blank" rel="noreferrer" className="mt-1.5 inline-block text-sm text-navy underline">{linkText}</a>
            </div>
          ))}
          {place && place.type !== "state" && (
            <p className="text-sm text-ink-soft">
              {place.type === "dc"
                ? "D.C. has no U.S. senators and no governor. Zega uses those answers for you."
                : `${place.name} has no U.S. senators. Zega uses that answer for you.`}
            </p>
          )}
        </div>
      </fieldset>

      <div className="card mt-4 p-5 sm:p-6">
      <label className="flex cursor-pointer items-center justify-between gap-4">
        <T k="start.amharic" className="font-semibold" amClass="text-sm" />
        <input
          id="amharic"
          type="checkbox"
          role="switch"
          className="peer sr-only"
          checked={s.amharic}
          onChange={(e) => setS({ ...s, amharic: e.target.checked })}
        />
        <span
          aria-hidden
          className="relative h-8 w-14 flex-none rounded-full bg-paper-200 transition after:absolute after:left-1 after:top-1 after:h-6 after:w-6 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-navy peer-checked:after:translate-x-6 peer-focus-visible:ring-2 peer-focus-visible:ring-navy/40"
        />
      </label>

      <div className="mt-6 border-t border-line/70 pt-5">
        <label htmlFor="rate" className="label">Read-aloud speed</label>
        <input
          id="rate"
          type="range"
          min={0.7}
          max={1.1}
          step={0.1}
          value={s.speechRate}
          onChange={(e) => setS({ ...s, speechRate: Number(e.target.value) })}
          className="w-full accent-navy"
        />
        <div className="flex justify-between text-xs text-ink-faint"><span>Slower</span><span>Normal</span></div>
      </div>
      </div>

      <button type="submit" className="btn-primary mt-6 w-full text-lg">
        <T k="start.save" amClass="hidden" />
        <Icon.Arrow className="h-5 w-5" />
      </button>
    </form>
  );
}

function StepTitle({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-navy font-display text-sm font-semibold text-white">{n}</span>
      <span className="pt-1 font-display text-lg font-semibold leading-snug">{children}</span>
    </div>
  );
}
