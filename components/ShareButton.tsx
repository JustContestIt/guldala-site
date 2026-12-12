"use client";

import { useState } from "react";
import { Icon } from "./icons";

// url: the page to share, by default the one open (a variety from the catalog's window shares its own page).
// A phone opens its share sheet (WhatsApp, Telegram…); a computer copies the link: Windows' share window is no help there
export function ShareButton({ label, copied, title, url }: { label: string; copied: string; title: string; url?: string }) {
  const [done, setDone] = useState(false);
  const share = async () => {
    const link = url ? new URL(url, location.origin).href : location.href;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) return navigator.share({ title, url: link }).catch(() => {});
    await navigator.clipboard.writeText(link);
    setDone(true);
    // the catalog's window keeps this button from one variety to the next
    setTimeout(() => setDone(false), 2500);
  };
  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 text-sm font-semibold hover:bg-surface"
    >
      <Icon name={done ? "check" : "share"} />
      <span aria-live="polite">{done ? copied : label}</span>
    </button>
  );
}
