"use client";

import Link from "next/link";
import { Icon } from "./icons";

// «Назад» by the page's title (Nikita 09.12.2026; before it «← На главную» stood on a strip of its own above every page).
// It goes one page back when that page was ours; a visitor who came from a search engine or opened the link directly goes
// to `href`, the page above this one, and stays on the site. `direct`: always to `href` (an order's page: the page before it
// is the checkout that has just been sent)
export function BackButton({ href, label, direct, className = "" }: { href: string; label: string; direct?: boolean; className?: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      onClick={(e) => {
        // the Navigation API lists this site's entries only, so index > 0 means «the page before was ours»;
        // a browser without it follows the link
        const nav = (window as { navigation?: { currentEntry?: { index: number } | null } }).navigation;
        if (direct || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !nav?.currentEntry?.index) return;
        e.preventDefault();
        history.back();
      }}
      className={`grid size-11 shrink-0 place-items-center rounded-full border border-line bg-white text-ink hover:bg-mint ${className}`}
    >
      <Icon name="arrow" className="size-5 rotate-180" strokeWidth={2} />
    </Link>
  );
}
