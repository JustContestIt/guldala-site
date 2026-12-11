"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, type IconName } from "./icons";

type Labels = { menu: string; open: string; close: string; wa: string };

export function MobileMenu({
  nav,
  waHref,
  labels,
  pdf,
}: {
  nav: [string, string, IconName?][];
  waHref: string;
  pdf?: [href: string, label: string];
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
        {/* three bars that fold into a cross */}
        <span aria-hidden="true" className={`${BAR} ${open ? "rotate-45" : "-translate-y-1.5"}`} />
        <span aria-hidden="true" className={`${BAR} ${open ? "opacity-0" : ""}`} />
        <span aria-hidden="true" className={`${BAR} ${open ? "-rotate-45" : "translate-y-1.5"}`} />
      </button>
      {/* Always in the page, so it can slide down from under the header and back; closed, it takes no clicks or focus */}
      <nav
        id="mobile-menu"
        aria-label={labels.menu}
        className={`absolute inset-x-0 top-16 overflow-hidden transition-[visibility] duration-300 ${open ? "" : "invisible"}`}
      >
        <div
          className={`border-b border-line bg-white transition-[translate,opacity] duration-300 ease-out ${open ? "" : "-translate-y-full motion-reduce:translate-y-0 motion-reduce:opacity-0"}`}
        >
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
          </div>
        </div>
      </nav>
    </div>
  );
}

const BAR =
  "col-start-1 row-start-1 h-[2.4px] w-4 rounded-full bg-current transition-[translate,rotate,opacity] duration-300 ease-out motion-reduce:transition-none";
