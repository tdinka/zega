"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icons";
import { useStore } from "@/lib/store";

// Reads the query string directly (see CLAUDE.md: useSearchParams + Suspense trap).
export default function UnlockSuccess() {
  const [, update] = useStore();
  const [code, setCode] = useState<string | null>(null);
  const [simulated, setSimulated] = useState(false);
  const [message, setMessage] = useState("Confirming your payment…");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    const direct = params.get("code");
    setSimulated(params.get("simulated") === "1");
    const body = sessionId ? { sessionId } : { code: direct };
    let tries = 0;

    async function check() {
      tries++;
      const res = await fetch("/api/unlock/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (data.ok) {
        setCode(data.code);
        update((s) => ({ ...s, unlock: { code: data.code, checkedAt: new Date().toISOString() } }));
      } else if (res.status === 202 && tries < 6) {
        setTimeout(check, 2000);
      } else {
        setMessage(data.error || "We couldn't confirm the payment. If you were charged, your code is on your Stripe receipt.");
      }
    }
    void check();
  }, [update]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code ?? "");
    } catch {
      /* the code is selectable on the page */
    }
  }

  return (
    <div className="page">
      {code ? (
        <div className="card rise p-7 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-good-50 text-good">
            <Icon.Check className="h-8 w-8" />
          </span>
          <h1 className="page-title mt-4">You're unlocked</h1>
          {simulated && <p className="mt-2 rounded bg-marigold-50 px-2 py-1 text-xs">Test mode: no real payment was taken.</p>}
          <p className="mt-4 text-ink-soft">Save your unlock code. Use it to unlock Zega on another phone or computer.</p>
          <p className="well mt-3 select-all px-4 py-3 font-mono text-2xl font-semibold tracking-wider">{code}</p>
          <button type="button" className="btn-quiet mt-3" onClick={copy}>Copy code</button>
          <Link href="/" className="btn-primary mt-6 w-full text-lg">Start studying</Link>
        </div>
      ) : (
        <p className="text-center text-ink-soft" role="status">{message}</p>
      )}
    </div>
  );
}
