"use client";

import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { Icon, type IconName } from "./icons";
import { LangSwitch } from "./LangSwitch";

type Labels = { menu: string; open: string; close: string; lang: string; wa: string };

export function MobileMenu({
  nav,
  waHref,
  lang,
  labels,
  pdf,
}: {
  nav: [string, string, IconName?][];
  waHref: string;
  pdf?: [href: string, label: string];
  lang: Lang;
  labels: Labels;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? labels.close : labels.open}
        onClick={() => setOpen(!open)}
        className="grid size-11 place-items-center rounded-xl bg-mint text-accent-dark hover:bg-line"
      >
        <Icon name={open ? "close" : "menu"} className="size-6" strokeWidth={2.4} />
      </button>
      {open && (
        <nav id="mobile-menu" aria-label={labels.menu} className="absolute inset-x-0 top-16 border-b border-line bg-white">
          <ul className="shell">
            {nav.map(([href, label, icon]) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-13 items-center gap-4 border-b border-line text-base hover:text-accent"
                >
                  {icon && <Icon name={icon} className="size-6 text-accent" />}
                  <span className="flex-1">{label}</span>
                  <Icon name="chevron" className="size-5 -rotate-90 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="shell grid gap-3 py-4">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-5 font-semibold text-white hover:bg-accent-dark"
            >
              <Icon name="whatsapp" /> {labels.wa}
            </a>
            {pdf && (
              <a
                href={pdf[0]}
                download="Guldala Catalog 2027.pdf"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-mint px-5 font-semibold text-accent-dark hover:bg-line"
              >
                <Icon name="download" /> {pdf[1]}
              </a>
            )}
            <div className="flex justify-center">
              <LangSwitch lang={lang} label={labels.lang} />
            </div>
          </div>
        </nav>
      )}
    </div>
  );
}
