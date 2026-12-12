"use client";

import { useState } from "react";
import { Icon } from "./Icons";
import { SITE_URL } from "@/lib/config";

/**
 * "Share Zega with a friend": opens the phone's share sheet (WhatsApp, Telegram, Messages…),
 * or copies the link where there is no share sheet. The link carries ?ref=share so a purchase
 * that started from a shared link shows up as "share" in Stripe.
 */
export default function ShareButton({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  const url = `${SITE_URL}/?ref=share`;

  async function share() {
    const data = {
      title: "Zega: U.S. citizenship test prep with Amharic help",
      text: "Practice the 128 U.S. citizenship test questions, explained in Amharic. Free to start.",
      url,
    };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // The learner closed the share sheet: nothing to do.
    }
  }

  return (
    <button type="button" onClick={share} className={className ?? "btn-quiet w-full text-base"}>
      <Icon.Arrow className="h-4 w-4 -rotate-45" />
      {copied ? "Link copied" : "Share Zega with a friend"}
    </button>
  );
}
