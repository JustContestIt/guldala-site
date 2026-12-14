"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Dict } from "@/content/dict/ru";
import { VARIETIES, withStock } from "@/content/varieties";
import { num, tenge } from "@/lib/format";
import { fmt } from "@/lib/i18n";
import { Icon } from "./icons";
import { linesFromPicks, quote, type Picks } from "@/lib/order";
import { almatyDay, PREPAYMENTS } from "@/lib/pricing";
import type { SeasonCurrent } from "@/lib/season";

// The order a visitor assembles in the catalog (variety slug → packs), kept in localStorage across pages and visits
const KEY = "guldala:picks";
const EMPTY: Picks = {};
const subs = new Set<() => void>();
let cache: Picks | undefined;

function read(): Picks {
  if (cache) return cache;
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    // stored data is user-editable: keep whole positive pack counts only
    cache = Object.fromEntries(Object.entries(raw ?? {}).filter(([, n]) => Number.isInteger(n) && n > 0 && n < 1000));
  } catch {
    cache = {};
  }
  return cache;
}

function save(next: Picks) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // private mode or full storage: the order still lives until the tab closes
  }
  subs.forEach((f) => f());
}

function subscribe(f: () => void) {
  subs.add(f);
  const other = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = undefined; // another tab changed the order
    f();
  };
  window.addEventListener("storage", other);
  return () => {
    subs.delete(f);
    window.removeEventListener("storage", other);
  };
}

export const usePicks = () => useSyncExternalStore(subscribe, read, () => EMPTY);

export function setPick(slug: string, packs: number) {
  const next = { ...read() };
  if (packs > 0) next[slug] = packs;
  else delete next[slug];
  save(next);
}

// ± one pack from the stored value, not the rendered one: fast double taps must all count; a color's stock caps its varieties
function bump(slug: string, delta: number, group: string[], max: number) {
  const p = read();
  if (delta > 0 && group.reduce((a, s) => a + (p[s] ?? 0), 0) >= max) return;
  setPick(slug, (p[slug] ?? 0) + delta);
}

// A typed pack count, cut to what the color has left after its other varieties (and to what read() keeps)
function setPacks(slug: string, packs: number, group: string[], max: number) {
  const p = read();
  const others = group.reduce((a, s) => a + (s === slug ? 0 : (p[s] ?? 0)), 0);
  setPick(slug, Math.min(packs, max - others, 999));
}

// On the order page right after sending: the basket is now an order
export function ClearPicks() {
  useEffect(() => save({}), []);
  return null;
}

type StepperT = Pick<Dict["calc"], "add" | "less" | "more" | "unit" | "count" | "max" | "limit" | "limitFull" | "packsStems">;

// − / + held down keep counting after a pause (user test 13.12.2026); a held − stops at one pack, only a tap takes the last one.
// The tap itself is the button's click, so a keyboard works as before and a hold doesn't add one more on release
function useRepeat() {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const repeated = useRef(false);
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  return (step: () => boolean, tap: () => void) => ({
    onPointerDown: () => {
      repeated.current = false;
      const tick = (ms: number) => {
        timer.current = setTimeout(() => {
          repeated.current = true;
          if (step()) tick(Math.max(60, ms * 0.85));
        }, ms);
      };
      tick(450);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(), // a long press on a phone opens no menu
    onClick: () => (repeated.current ? (repeated.current = false) : tap()),
  });
}

// "В заказ" until the first pack, then − N + with N typeable (50 packs shouldn't take 50 taps); varieties of one color share that color's stock.
// limit: `max` is the CRM's cap per order (white, Алиям 08.12.2026), in flowers: said under the button from the start, in full at the cap.
// pack: flowers in a pack, so the line under it says what the number counts (a phone card has no room for «пач.»)
export function PickStepper({ slug, group, max, limit, pack, label, t }: { slug: string; group: string[]; max: number; limit?: number; pack: number; label: string; t: StepperT }) {
  const picks = usePicks();
  const n = picks[slug] ?? 0;
  // only an empty or zero field lives here while typing: a positive number goes straight to the order
  const [draft, setDraft] = useState<string | null>(null);
  const repeat = useRepeat();
  const full = group.reduce((a, s) => a + (picks[s] ?? 0), 0) >= max;
  const note = limit ? (
    <p className={`mt-1 text-xs ${full ? "text-warn" : "text-muted"}`}>{fmt(full ? t.limitFull : t.limit, { n: num(limit) })}</p>
  ) : (
    full && n > 0 && <p className="mt-1 text-xs text-warn">{t.max}</p>
  );
  const hold = "touch-manipulation select-none [-webkit-touch-callout:none]";
  if (!n)
    return (
      <>
      <button
        type="button"
        onClick={() => bump(slug, 1, group, max)}
        disabled={full}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-accent px-3 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-40"
      >
        + {t.add}
      </button>
      <p className="mt-1 text-xs text-muted tabular-nums">{fmt(t.packsStems, { n: 1, stems: num(pack) })}</p>
      {note}
      </>
    );
  // a container: in a narrow card (two in a row on a phone) the buttons get narrower and «пач.» is left to screen readers
  return (
    <div className="@container">
      <div className="flex items-center justify-between rounded-xl border border-accent">
        <button
          type="button"
          {...repeat(
            () => (read()[slug] ?? 0) > 1 && (bump(slug, -1, group, max), true),
            () => bump(slug, -1, group, max),
          )}
          aria-label={fmt(t.less, { label })}
          className={`grid h-11 w-10 shrink-0 place-items-center text-lg @max-[10rem]:w-8 ${hold}`}
        >
          −
        </button>
        {/* 16px text: iOS zooms the page into smaller inputs */}
        <label className="flex items-center gap-1 text-sm font-semibold">
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            enterKeyHint="done"
            aria-label={fmt(t.count, { label })}
            value={draft ?? String(n)}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "").slice(0, 3);
              if (Number(v) > 0) setPacks(slug, Number(v), group, max);
              setDraft(Number(v) > 0 ? null : v);
            }}
            onBlur={() => {
              if (draft === "0") setPick(slug, 0); // an empty field just goes back to the count
              setDraft(null);
            }}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            className="h-9 w-11 rounded-lg bg-mint text-center text-base tabular-nums outline-accent focus:bg-white focus:outline-2"
          />
          <span className="@max-[10rem]:sr-only">{t.unit}</span>
        </label>
        <button
          type="button"
          {...repeat(
            () => {
              const before = read()[slug] ?? 0;
              bump(slug, 1, group, max);
              return (read()[slug] ?? 0) > before;
            },
            () => bump(slug, 1, group, max),
          )}
          disabled={full}
          aria-label={fmt(t.more, { label })}
          className={`grid h-11 w-10 shrink-0 place-items-center text-lg disabled:opacity-30 @max-[10rem]:w-8 ${hold}`}
        >
          +
        </button>
      </div>
      <p className="mt-1 text-xs text-muted tabular-nums">{fmt(t.packsStems, { n, stems: num(n * pack) })}</p>
      {note}
    </div>
  );
}

// In the header of every tulip page, empty or not; the badge counts packs of varieties still on the site (review 28.11.2026)
// `extra`: the slugs of the varieties the CRM added to the list (Header's Cart)
export function CartLink({ href, label, unit, extra = [] }: { href: string; label: string; unit: string; extra?: string[] }) {
  const picks = usePicks();
  const n = [...VARIETIES.map((v) => v.slug), ...extra].reduce((a, slug) => a + (picks[slug] ?? 0), 0);
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold ${n > 0 ? "bg-accent text-white hover:bg-accent-dark" : "bg-mint text-accent-dark hover:bg-line"}`}
    >
      <Icon name="bag" />
      {/* a filled order on a phone: the number says it, and the Kazakh «Тапсырыс» fits beside RU / KZ (12.12.2026) */}
      <span className={n > 0 ? "max-sm:sr-only" : "max-[379px]:sr-only"}>{label}</span>
      {n > 0 && (
        <span className="grid h-6 min-w-6 place-items-center rounded-full bg-white px-1.5 text-xs text-accent-dark tabular-nums">
          {n}
          <span className="sr-only"> {unit}</span>
        </span>
      )}
    </Link>
  );
}

// Shown while the order has something in it: a bar along the bottom on a phone, a dark card on a wide screen, apart from
// the filters (Nikita 09.12.2026). The card floats in the bottom right corner; `inline` is the same card in the page's
// flow, for the top of the catalog's side column, where it covers no variety.
// `token` comes from a WhatsApp link (?c=): remembered in a cookie so the checkout can fill the contacts in, whichever
// page the client opens it from
export function OrderBar({
  data,
  href,
  token,
  t,
  inline = false,
  className = "",
}: {
  data: Pick<SeasonCurrent, "season" | "asOf" | "priceGrid" | "stock">;
  href: string;
  token?: string;
  t: Dict["calc"]["bar"];
  inline?: boolean;
  className?: string;
}) {
  const picks = usePicks();
  useEffect(() => {
    if (token) document.cookie = `guldala_c=${token}; path=/; max-age=2592000; samesite=lax`;
  }, [token]);
  const { lines } = linesFromPicks(picks, withStock(data.stock), data.stock);
  if (!lines.length) return null;
  // the full price, no «от»: the 100 % discount shows at the checkout once the date allows it (review 12.11.2026, Ц3)
  const q = quote(data, lines, PREPAYMENTS[0], almatyDay(new Date(data.asOf)));
  const warn = q.white || q.missingStems || q.negotiable;
  const sum = (
    <>
      <p className="font-semibold">{fmt(t.packs, { n: q.stems / data.season.packSize, stems: q.stems })}</p>
      <p className={inline ? (warn ? "text-[#ffd98a]" : "text-white/75") : warn ? "text-warn lg:text-[#ffd98a]" : "text-muted lg:text-white/75"}>
        {q.white
          ? fmt(t.white, { pct: q.white.pct })
          : q.missingStems
          ? fmt(t.toMin, { n: q.missingStems, min: data.season.minStems })
          : q.negotiable
            ? fmt(t.negotiable, { n: num(data.season.negotiableFrom) })
            : fmt(t.sum, { sum: tenge(q.total) })}
      </p>
    </>
  );
  const link = "inline-flex min-h-11 items-center justify-center rounded-xl px-4 py-1.5 text-center text-sm leading-tight font-semibold";
  if (inline)
    return (
      <div data-order-inline className={`gap-3 rounded-2xl bg-accent-dark p-4 text-sm text-white shadow-sm ${className}`}>
        <div>{sum}</div>
        <Link href={href} className={`${link} bg-white text-accent-dark hover:bg-mint`}>
          {t.checkout}
        </Link>
      </div>
    );
  return (
    <div
      data-order-bar
      className={`fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:inset-x-auto lg:right-6 lg:bottom-6 lg:rounded-2xl lg:border-0 lg:bg-accent-dark lg:text-white lg:shadow-xl lg:backdrop-blur-none ${className}`}
    >
      <div className="shell flex items-center gap-3 py-3 lg:gap-6 lg:p-3 lg:pl-5">
        <div className="min-w-0 flex-1 text-sm lg:whitespace-nowrap">{sum}</div>
        {/* in the bar at most ~half of it: «Оформить бронь / заказ» is long, in Kazakh longer still, so it wraps instead of squeezing the count */}
        <Link
          href={href}
          className={`${link} max-w-[62%] bg-accent text-white hover:bg-accent-dark lg:max-w-none lg:bg-white lg:whitespace-nowrap lg:text-accent-dark lg:hover:bg-mint`}
        >
          {t.checkout}
        </Link>
      </div>
    </div>
  );
}
