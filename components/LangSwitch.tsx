"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { localHref, type Lang } from "@/lib/i18n";

// Reads the URL on click, not during render: the proxy rewrite makes usePathname differ between server and client.
// A soft pill like the header's buttons (Nikita 12.12.2026): both languages on a computer, the current one in white;
// on a phone, beside the name, only the other one, so the header still fits «Тапсырыс»
export function LangSwitch({ lang, label, className = "" }: { lang: Lang; label: string; className?: string }) {
  const router = useRouter();
  const go = (to: Lang) => (e: MouseEvent) => {
    e.preventDefault();
    if (to === lang) return;
    const path = location.pathname.replace(/^\/(kz|ru)(?=\/|$)/, "") || "/";
    router.push(localHref(to, path) + location.search);
  };
  const cls = (l: Lang) =>
    `inline-flex min-h-10 items-center rounded-lg px-2 lg:min-h-9 lg:px-2.5 ${l === lang ? "bg-white shadow-sm max-lg:hidden" : "lg:text-accent-dark/70 lg:hover:text-accent-dark"}`;
  return (
    <nav aria-label={label} className={`flex items-center rounded-xl bg-mint p-0.5 text-sm font-semibold text-accent-dark lg:p-1 ${className}`}>
      <Link href="/" hrefLang="ru" lang="ru" onClick={go("ru")} aria-current={lang === "ru" ? "true" : undefined} className={cls("ru")}>
        RU
      </Link>
      <Link href="/kz" hrefLang="kk" lang="kk" onClick={go("kz")} aria-current={lang === "kz" ? "true" : undefined} className={cls("kz")}>
        KZ
      </Link>
    </nav>
  );
}
