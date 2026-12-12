"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { T } from "@/components/Amharic";
import { Icon } from "@/components/Icons";
import { PRICE_LABEL, REFUND_DAYS } from "@/lib/config";
import { isUnlocked, useStore } from "@/lib/store";

const INCLUDED = [
  "Amharic translation and explanation for all 128 questions",
  "Unlimited practice tests that follow the real USCIS rules",
  "Spoken mock interview: the officer reads, you answer out loud",
  "Readiness score and progress by section",
  "Works on your phone, tablet and computer",
];

export default function Unlock() {
  const router = useRouter();
  const [store, update, ready] = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [codeMsg, setCodeMsg] = useState<string | null>(null);

  async function buy() {
    setBusy(true);
    setError(null);
    try {
      let ref = "";
      try { ref = localStorage.getItem("zega.ref") ?? ""; } catch {}
      const res = await fetch("/api/unlock/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref }) });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Checkout didn't start.");
      if (body.url.startsWith("/")) router.push(body.url);
      else window.location.href = body.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout didn't start.");
      setBusy(false);
    }
  }

  async function redeem(e: React.FormEvent) {
    e.preventDefault();
    setCodeMsg(null);
    const res = await fetch("/api/unlock/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.ok) {
      update((s) => ({ ...s, unlock: { code: body.code, checkedAt: new Date().toISOString() } }));
      setCodeMsg("Unlocked on this device.");
    } else {
      setCodeMsg(body.error || "That code didn't work.");
    }
  }

  if (ready && isUnlocked(store)) {
    return (
      <div className="page">
        <div className="card rise p-7 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-good-50 text-good">
            <Icon.Check className="h-8 w-8" />
          </span>
          <h1 className="page-title mt-4">You're unlocked</h1>
          <p className="mt-2 text-ink-soft">Everything in Zega is open on this device.</p>
          <div className="well mt-5 p-4">
            <p className="eyebrow">Your unlock code</p>
            <p className="mt-1 select-all font-mono text-xl font-semibold tracking-wide">{store.unlock!.code}</p>
          </div>
          <p className="mt-3 text-sm text-ink-soft">Keep this code. Use it to unlock Zega on another phone or computer.</p>
          <Link href="/" className="btn-primary mt-6 w-full text-lg">Keep studying</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <T k="unlock.title" as="h1" className="page-title" amClass="text-base !font-bold" />
      <T k="unlock.body" as="p" className="mt-2 block text-ink-soft" amClass="text-sm" />

      <div className="card mt-5 overflow-hidden">
        <div className="bg-navy p-6 text-white">
          <p className="flex items-baseline gap-2">
            <span className="font-display text-5xl font-semibold tabular-nums">{PRICE_LABEL}</span>
            <span className="text-white/75">one time</span>
          </p>
          <p className="mt-1 text-sm text-white/75">No subscription. Nothing renews. {REFUND_DAYS}-day refund.</p>
        </div>
        <div className="p-6">
          <ul className="space-y-3">
            {INCLUDED.map((x) => (
              <li key={x} className="flex items-start gap-3 text-base leading-snug">
                <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-good-50 text-good">
                  <Icon.Check className="h-3.5 w-3.5" />
                </span>
                {x}
              </li>
            ))}
          </ul>
          <button type="button" className="btn-primary mt-6 w-full text-lg" onClick={buy} disabled={busy}>
            {!busy && <Icon.Lock className="h-5 w-5" />}
            {busy ? "Starting checkout…" : `Unlock for ${PRICE_LABEL}`}
          </button>
          {error && <p role="alert" className="mt-3 text-sm text-wrong">{error}</p>}
          <p className="mt-3 text-center text-xs text-ink-faint">Secure payment by Stripe. You'll get an unlock code to use on any device.</p>
        </div>
      </div>

      <form onSubmit={redeem} id="code" className="card mt-4 scroll-mt-24 p-5 sm:p-6">
        <label htmlFor="code-input" className="label">Already paid? Enter your unlock code</label>
        <div className="flex gap-2">
          <input id="code-input" className="field min-w-0 flex-1 font-mono uppercase" placeholder="ZEGA-AB12-CD34" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="off" />
          <button type="submit" className="btn-quiet px-5 text-base" disabled={!code.trim()}>Unlock</button>
        </div>
        {codeMsg && <p className="mt-2 text-sm text-ink-soft" role="status">{codeMsg}</p>}
        <p className="mt-2 text-xs text-ink-faint">Your code is on the payment receipt Stripe emailed you.</p>
      </form>
    </div>
  );
}
