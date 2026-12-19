"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { SHADE_HEX, SHADES, TULIP_TYPES } from "@/content/colors";
import type { Dict } from "@/content/dict/ru";
import { activeFilters, categoryOf, matches, readFilters, writeFilters, type Facets, type Filters } from "@/lib/catalog";
import { Icon } from "./icons";
import { ColorDot, inputCls } from "./ui";

// card, row and detail come rendered from the server; the browser only filters them and opens the window
export type CatalogItem = Facets & { slug: string; name: string; card: ReactNode; row: ReactNode; detail: ReactNode };

type Props = {
  items: CatalogItem[];
  counts: string[]; // counts[n]: «n сортов» in the page language — functions can't be handed to the browser
  shows: string[]; // shows[n]: «Показать n сортов»
  t: Dict["sorta"]["ui"];
  colors: Dict["colors"];
  types: Dict["types"];
  head: ReactNode; // «Назад» and the title: above the bar on a phone, above the filters on a wide screen
  pdf: ReactNode; // the PDF catalog's link, in the tabs' row
  order: ReactNode; // the order as a card, above the filters on a wide screen
};

const LABEL = "text-xs font-semibold tracking-wide text-muted uppercase";
const CHIP =
  "inline-flex items-center gap-2 rounded-full border border-line bg-white text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white";
// a literal color: older Safari doesn't pass the theme variables to ::backdrop
const DIALOG = "pop bg-white p-0 text-ink shadow-xl backdrop:bg-[#15231b80]";

// A change starts from the live address, not from this render: two quick taps both count.
// Next.js picks the new address up in useSearchParams; nothing goes to the server
const update = (change: (f: Filters) => Partial<Filters>) => {
  const cur = readFilters(new URLSearchParams(location.search));
  history.replaceState(null, "", writeFilters({ ...cur, ...change(cur) }, location.search) || location.pathname);
};

// New filters or the other type show the list from its start, just under the pinned bars, not from where the longer list
// was scrolled to; a page still at its top stays put. A wide screen has the title beside the tabs: its list starts at the
// page's top (Tailwind's lg). Smooth (Nikita 19.12.2026), unless the system asks for less motion
const toListStart = (el: HTMLElement | null) => {
  const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  if (matchMedia("(min-width: 64rem)").matches) scrollTo({ top: 0, behavior });
  else if (el && el.getBoundingClientRect().top < parseFloat(getComputedStyle(el).scrollMarginTop)) el.scrollIntoView({ behavior });
};

// Cards or rows: beside the title on a phone (Nikita 09.12.2026: in the sticky bar it left the search too narrow to read
// what is typed), at the end of the tabs' row on a wide screen
function ViewToggle({ t, className = "" }: { t: Pick<Dict["sorta"]["ui"], "view" | "grid" | "list">; className?: string }) {
  const { view } = readFilters(useSearchParams());
  return (
    <div role="group" aria-label={t.view} className={`flex shrink-0 rounded-full border border-line bg-white p-1 ${className}`}>
      {(["grid", "list"] as const).map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={view === v}
          aria-label={t[v]}
          title={t[v]}
          onClick={() => update(() => ({ view: v }))}
          className="grid size-9 place-items-center rounded-full text-muted aria-pressed:bg-accent aria-pressed:text-white"
        >
          <Icon name={v === "grid" ? "grid" : "rows"} className="size-4.5" />
        </button>
      ))}
    </div>
  );
}

export function Catalog({ items, counts, shows, t, colors, types, head, pdf, order }: Props) {
  // The filters live in the address only: a link to the catalog (the header's «Сорта») shows what it says, like a reload
  const f = readFilters(useSearchParams());
  const [open, setOpen] = useState<CatalogItem>();
  const sheet = useRef<HTMLDialogElement>(null);
  const peek = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const side = useRef<HTMLInputElement>(null); // the same search in the side column on a wide screen
  const list = useRef<HTMLDivElement>(null);
  const opened = useRef(""); // the address when the filters opened
  // Classic and peony-like are two categories, each in groups by color (review 28.11.2026); the other filters work inside one
  const type = categoryOf(items, f);
  const shown = items.filter((x) => matches(x, { ...f, type }));
  const active = activeFilters({ ...f, q: "" }); // the badge counts what is behind the button; the search is out in the bar

  // The search box isn't bound to the address while typing (the address catches up a moment later), so it follows the
  // address only when someone else changed it: the header's «Сорта» link, «Сбросить»
  useEffect(() => {
    for (const el of [search.current, side.current]) if (el && document.activeElement !== el) el.value = f.q;
  }, [f.q]);

  const reset = () => {
    update(() => ({ q: "", colors: [], stock: false, twoTone: false }));
    for (const el of [search.current, side.current]) if (el) el.value = "";
  };
  const openFilters = () => {
    opened.current = location.search;
    sheet.current?.showModal();
  };
  const filtersClosed = () => {
    if (location.search !== opened.current) toListStart(list.current);
  };
  // A tap on the other type scrolls once its list is on the page: started before, the swap under it made a phone jump back
  // mid-way. Not on its own: with cacheComponents a page coming back from hidden (Activity) runs its Effects again
  const typed = useRef(false);
  useEffect(() => {
    if (typed.current) toListStart(list.current);
    typed.current = false;
  }, [type]);

  // A plain click on a variety's link opens the window; with Ctrl/⌘ or Shift the browser still opens its page
  const click = (x: CatalogItem) => (e: MouseEvent) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !(e.target as Element).closest("a")) return;
    e.preventDefault();
    // The variety goes into the window first, then it opens. Not from an Effect on `open`: with cacheComponents a page left
    // for another one is kept hidden (Activity), its Effects run again when it comes back and reopened the last variety.
    // The window keeps its last variety while it fades out, so the same one again only reopens
    flushSync(() => setOpen(x));
    peek.current?.showModal();
  };

  // Classic / peony-like: a switch like the view toggle, the chosen half filled (Nikita 14.12.2026: «более выделенными»; were text
  // tabs of 09.12.2026), the PDF and (wide screen) the view in the same row. On a phone it takes the
  // row's width, the counts go under 380 px; the row stands under the bar with the filters and the search
  const tabs = (
    <div role="group" aria-label={t.type} className="flex min-w-0 flex-1 rounded-full bg-white p-1 shadow-sm ring-1 ring-black/5 lg:flex-none">
      {TULIP_TYPES.map((k) => (
        <button
          key={k}
          type="button"
          aria-pressed={type === k}
          onClick={() => {
            if (k === type) return toListStart(list.current);
            typed.current = true;
            update(() => ({ type: k }));
          }}
          className="group inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-[13px] font-semibold whitespace-nowrap text-muted transition-colors hover:text-ink aria-pressed:bg-accent aria-pressed:text-white sm:gap-2 sm:px-5 sm:text-[15px] lg:flex-none"
        >
          <span className="truncate">{types[k]}</span>
          <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-surface px-1 text-[11px] tabular-nums group-aria-pressed:bg-white/20 max-[379px]:hidden sm:h-6 sm:min-w-6 sm:px-1.5 sm:text-xs">
            {items.filter((x) => matches(x, { ...f, type: k })).length}
          </span>
        </button>
      ))}
    </div>
  );

  const searchBox = (ref: typeof search, className: string) => (
    <label className={`relative min-w-0 ${className}`}>
      <span className="sr-only">{t.search}</span>
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted" />
      <input
        ref={ref}
        type="search"
        defaultValue={f.q}
        onChange={(e) => update(() => ({ q: e.target.value }))}
        placeholder={t.searchHint}
        enterKeyHint="search"
        className={`${inputCls} rounded-full! pl-10! text-ellipsis`}
      />
    </label>
  );
  // `narrow`: the side column, with a smaller chip (two colors fit in a row) and «Сбросить» a link by «Цвет» instead of a
  // button of its own, so the column with the order above it still fits a laptop's height
  const panel = (narrow: boolean) => (
    <>
      <div className="grid gap-1">
        {(["stock", "twoTone"] as const).map((k) => (
          <Switch key={k} on={f[k]} onClick={() => update((c) => ({ [k]: !c[k] }))}>
            {t[k === "stock" ? "inStock" : k]}
          </Switch>
        ))}
      </div>
      <fieldset>
        <legend className={`${LABEL} flex w-full items-center justify-between`}>
          {t.color}
          {narrow && active > 0 && (
            <button type="button" onClick={reset} className="font-semibold tracking-normal text-accent normal-case underline underline-offset-2">
              {t.reset}
            </button>
          )}
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SHADES.map((c) => {
            const on = f.colors.includes(c);
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => update((cur) => ({ colors: cur.colors.includes(c) ? cur.colors.filter((x) => x !== c) : [...cur.colors, c] }))}
                className={`${CHIP} ${narrow ? "min-h-9 px-3" : "min-h-11 px-4"}`}
              >
                <ColorDot hex={SHADE_HEX[c]} /> {colors[c]}
              </button>
            );
          })}
        </div>
      </fieldset>
      {!narrow && (
        <button
          type="button"
          onClick={reset}
          disabled={!active}
          className="min-h-11 rounded-xl border border-dashed border-muted/40 text-sm text-muted hover:bg-white disabled:opacity-50"
        >
          {t.reset}
        </button>
      )}
    </>
  );

  return (
    <>
      {/* the tabs show the counts; the line is for screen readers */}
      <p aria-live="polite" className="sr-only">
        {counts[shown.length]}
      </p>
      {/* A wide screen has room at the side, not in height: the title and the filters stand in a side column, the tabs' row and
          the varieties beside them, so nothing but the header sits over the varieties (09.12.2026) */}
      <div className="shell max-lg:flex max-lg:flex-col lg:grid lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-x-8 lg:gap-y-4 lg:pt-2.5 xl:pt-5">
        <div className="max-lg:flex max-lg:items-center max-lg:gap-3 max-lg:pt-3 lg:col-start-1 lg:row-start-1">
          {head}
          <ViewToggle t={t} className="lg:hidden" />
        </div>

        {/* Plain sticky under the sticky header: same height stuck or not, so nothing jumps while scrolling. It comes first on
            the page and keeps its left end free: that is where «Назад» floats (components/BackButton.tsx), in line with it */}
        <div className="sticky top-16 z-20 order-first -mx-4 border-b border-line bg-surface px-4 sm:-mx-6 sm:px-6 lg:hidden">
          <div className="flex h-15 items-center gap-2 pl-13 sm:gap-3 sm:pl-14">
            <button
              type="button"
              onClick={openFilters}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-accent/25 bg-white px-4 text-sm font-semibold text-accent shadow-sm hover:bg-mint"
            >
              <Icon name="filter" /> <span className="max-sm:sr-only">{t.filters}</span>
              {active > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs text-white">{active}</span>}
            </button>
            {searchBox(search, "flex-1 sm:max-w-xs")}
          </div>
        </div>

        {/* Pinned too: under the bar on a phone (header 4rem + bar 3.75rem + its border), under the header on a wide screen */}
        <div className="sticky top-[calc(7.75rem+1px)] z-20 flex items-center gap-2 border-b border-line bg-surface py-2 max-lg:-mx-4 max-lg:px-4 sm:gap-3 max-lg:sm:-mx-6 max-lg:sm:px-6 lg:top-16 lg:col-start-2 lg:row-start-1">
          {tabs}
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {pdf}
            <ViewToggle t={t} className="max-lg:hidden" />
          </div>
        </div>

        {/* The order and the filters stay in view while they fit the screen's height, and go with the page on a lower one
            (there the order is the card in the corner): never a scroll of their own (Nikita 09.12.2026) */}
        <aside aria-label={t.filters} className="top-18 grid gap-4 self-start max-lg:hidden lg:col-start-1 lg:row-start-2 [@media(min-height:41rem)]:sticky">
          {order}
          <div className="grid gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
            {searchBox(side, "")}
            {panel(true)}
          </div>
        </aside>

        <div ref={list} className="scroll-mt-48 pt-3 lg:col-start-2 lg:row-start-2 lg:scroll-mt-32 lg:pt-0">
          {shown.length ? (
            SHADES.map((c) => {
              const group = shown.filter((x) => x.color === c);
              return (
                group.length > 0 && (
                  <section key={c} className="pb-8">
                    <h2 className="mb-3 flex items-center gap-2 text-xl">
                      <ColorDot hex={SHADE_HEX[c]} className="size-4" /> {colors[c]}
                      <span className="text-sm font-normal text-muted">{group.length}</span>
                    </h2>
                    <ul className={f.view === "grid" ? "grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3" : "grid gap-3 lg:grid-cols-2"}>
                      {group.map((x) => (
                        <li key={x.slug} onClickCapture={click(x)}>
                          {f.view === "grid" ? x.card : x.row}
                        </li>
                      ))}
                    </ul>
                  </section>
                )
              );
            })
          ) : (
            <div className="rounded-2xl bg-white p-8 text-center text-muted">
              <p>{t.empty}</p>
              <button type="button" onClick={reset} className="mt-3 min-h-11 text-accent underline underline-offset-2">
                {t.reset}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filters: a bottom sheet on the phone, a centred box on a wide screen; the list behind updates as you tap */}
      <dialog
        ref={sheet}
        aria-labelledby="catalog-filters"
        onClick={closeOnBackdrop}
        onClose={filtersClosed}
        className={`${DIALOG} pop-sheet m-0 mt-auto max-h-[92svh] w-full max-w-none rounded-t-3xl sm:m-auto sm:max-w-md sm:rounded-3xl`}
      >
        <div className="flex max-h-[inherit] flex-col">
          <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
            <h2 id="catalog-filters" className="text-xl">
              {t.filters}
            </h2>
            <Close label={t.close} onClick={() => sheet.current?.close()} />
          </div>
          <div className="overflow-y-auto overscroll-contain px-4 pb-4">
            <div className="grid gap-6 rounded-2xl bg-surface p-4">{panel(false)}</div>
          </div>
          <div className="border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={() => sheet.current?.close()}
              className="min-h-12 w-full rounded-2xl bg-accent text-base font-semibold text-white hover:bg-accent-dark"
            >
              {shows[shown.length]}
            </button>
          </div>
        </div>
      </dialog>

      <dialog
        ref={peek}
        aria-label={open?.name}
        onClick={closeOnBackdrop}
        className={`${DIALOG} m-auto max-h-[calc(100svh-2rem)] w-[calc(100%-1.5rem)] max-w-lg overflow-hidden rounded-3xl`}
      >
        {/* first in the window, so opening it focuses «Закрыть» rather than the order button */}
        <Close label={t.close} onClick={() => peek.current?.close()} className="absolute top-3 right-3 z-10" />
        {open && <div className="max-h-[inherit] overflow-y-auto overscroll-contain p-4 pt-16 sm:px-6 sm:pb-6">{open.detail}</div>}
      </dialog>
    </>
  );
}

function Switch({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onClick} className="flex min-h-11 items-center justify-between gap-4 text-left font-medium">
      {children}
      <span aria-hidden="true" className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-accent" : "bg-line"}`}>
        <span className={`absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
      </span>
    </button>
  );
}

// A tap on the backdrop lands on the <dialog> itself, a tap on its content lands inside
const closeOnBackdrop = (e: MouseEvent<HTMLDialogElement>) => e.target === e.currentTarget && e.currentTarget.close();

function Close({ label, onClick, className = "" }: { label: string; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`grid size-10 shrink-0 place-items-center rounded-full bg-surface text-ink shadow-sm hover:bg-mint ${className}`}
    >
      <Icon name="close" strokeWidth={2.2} />
    </button>
  );
}
