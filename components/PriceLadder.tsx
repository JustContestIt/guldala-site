"use client";

import type { Dict } from "@/content/dict/ru";
import { num, tenge } from "@/lib/format";
import { fmt } from "@/lib/i18n";
import type { PriceRow } from "@/lib/season";
import { usePicks } from "./Picks";

// The price per stem by the size of the whole order, the client's step marked and how many stems to the next one
// (Nikita 14.12.2026: «мотивировать клиента дозаказать до определённой цены»). stems: the order's size; without it, the
// catalog's basket (every variety has the season's pack)
export function PriceLadder({ bands, neg, pack, stems, t, className = "" }: { bands: Pick<PriceRow, "minStems" | "pricePerStem">[]; neg: number; pack: number; stems?: number; t: Dict["calc"]["ladder"]; className?: string }) {
  const picks = usePicks();
  const n = stems ?? Object.values(picks).reduce((a, x) => a + x, 0) * pack;
  if (!bands.length) return null;
  // below the first step the CRM still charges the first step's price; an empty order marks nothing
  const at = n > 0 ? Math.max(0, bands.filter((b) => b.minStems <= n).length - 1) : -1;
  const next = at >= 0 && !(neg > 0 && n >= neg) ? bands[at + 1] : undefined;
  const upTo = (i: number) => bands[i + 1]?.minStems ?? (neg > bands[i].minStems ? neg : 0);
  return (
    <div className={`rounded-xl bg-surface p-4 text-sm ${className}`}>
      <p className="font-semibold">{t.title}</p>
      <ul className="mt-2 grid gap-0.5 tabular-nums">
        {bands.map((b, i) => (
          <li key={b.minStems} className={`flex justify-between gap-3 rounded-lg px-2 py-1 ${i === at ? "bg-mint font-semibold text-accent-dark" : ""}`}>
            <span>
              {upTo(i) ? fmt(t.range, { from: num(b.minStems), to: num(upTo(i) - 1) }) : fmt(t.from, { from: num(b.minStems) })}
              {i === at && <span className="font-normal"> · {t.you}</span>}
            </span>
            <span>{tenge(b.pricePerStem)}</span>
          </li>
        ))}
        {neg > 0 && (
          <li className="flex justify-between gap-3 px-2 py-1 text-muted">
            <span>{fmt(t.from, { from: num(neg) })}</span>
            <span>{t.negotiable}</span>
          </li>
        )}
      </ul>
      {next && <p className="mt-2 px-2 font-semibold text-accent-dark">{fmt(t.next, { n: num(next.minStems - n), price: tenge(next.pricePerStem) })}</p>}
    </div>
  );
}
