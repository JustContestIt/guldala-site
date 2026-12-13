"use client";

import { useState } from "react";
import { Icon } from "./icons";

// Both states (icon and wording) share one grid cell, as the burger's lines in MobileMenu: the button is as wide as the
// longer one from the start, so nothing moves when the link is copied (Nikita 13.12.2026: it jumped to a new line, below
// the window's edge), and one blurs out while the other blurs in on the same spot
const layer = "col-start-1 row-start-1 inline-flex items-center gap-2 transition-[opacity,filter,translate] duration-400 ease-in-out motion-reduce:transition-none";
const gone = (up: boolean) => `opacity-0 blur-[3px] ${up ? "-translate-y-1.5" : "translate-y-1.5"}`;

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
    <>
      <button
        type="button"
        onClick={share}
        className="inline-grid min-h-11 place-items-center rounded-xl border border-line bg-white px-5 text-sm font-semibold whitespace-nowrap hover:bg-surface"
      >
        <span aria-hidden={done} className={`${layer} ${done ? gone(true) : ""}`}>
          <Icon name="share" />
          {label}
        </span>
        <span aria-hidden={!done} className={`${layer} ${done ? "" : gone(false)}`}>
          <Icon name="check" />
          {copied}
        </span>
      </button>
      {/* outside the button, so its name stays the one visible wording */}
      <span className="sr-only" aria-live="polite">
        {done ? copied : ""}
      </span>
    </>
  );
}
