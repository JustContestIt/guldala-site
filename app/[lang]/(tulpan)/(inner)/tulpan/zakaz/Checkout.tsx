"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { Icon } from "@/components/icons";
import { PhoneInput } from "@/components/PhoneInput";
import { PickStepper, setPick, usePicks } from "@/components/Picks";
import { PriceLadder } from "@/components/PriceLadder";
import { ColorDot, Field, inputCls, VarietyNo } from "@/components/ui";
import { COLOR_HEX } from "@/content/colors";
import type { Dict } from "@/content/dict/ru";
import { waLink } from "@/content/site";
import { groupOf, lineOf as productOf, withStock, type Variety } from "@/content/varieties";
import { num, tenge } from "@/lib/format";
import { fmt, type Lang } from "@/lib/i18n";
import { limitOf, linesFromPicks, quote, serializePicks, slotsFor } from "@/lib/order";
import { banded } from "@/lib/photo-band";
import { almatyDay, bandsOn } from "@/lib/pricing";
import type { SeasonCurrent } from "@/lib/season";
import { submitOrder } from "./actions";

type Props = {
  lang: Lang;
  data: Pick<SeasonCurrent, "season" | "asOf" | "priceGrid" | "stock">;
  t: Dict["calc"];
  labels: Record<string, string>; // productId → "Красные пионовидные"
  catalogHref: string;
  // from ?c=TOKEN (a WhatsApp link): contacts the CRM already knows
  client?: { company: string; name: string; phone: string };
  prefillToken?: string;
  discount: string | null; // the 100 % discount as an advert, worded on the server
  pickupNote: string; // «Выдача тюльпанов начинается с 24 февраля 2027 года», worded on the server from the CRM's window
  photos: Record<string, StaticImageData | undefined>; // variety slug → its card photo
};

// The order comes from the catalog (variety picks); here it is checked, priced and sent
export function Checkout({ lang, data, t, labels, catalogHref, client, prefillToken, discount, pickupNote, photos }: Props) {
  const picks = usePicks();
  const [date, setDate] = useState("");
  // the client picks the prepayment, the smallest one first: a fixed 40 % put some off (client 17.12.2026)
  const pcts = data.season.prepayments; // 20…100 by 10: the CRM's season steps
  const [pct, setPct] = useState(pcts[0]);
  const [slot, setSlot] = useState("");
  const [legal, setLegal] = useState<"person" | "legal">("person"); // «физ. лицо» by default (call 14.12.2026)
  const [kaspiOther, setKaspiOther] = useState(false); // who pays by Kaspi isn't always who writes in WhatsApp (client sheet 03.12.2026)
  const [state, action, pending] = useActionState(submitOrder, null);
  const [checked, setChecked] = useState(false);
  // what is still empty or wrong after a submit, named again under the button: the jump to the first field alone went
  // unnoticed on a phone and read as «the order went through» (user test 13.12.2026)
  const [missing, setMissing] = useState<string[]>([]);
  const formRef = useRef<HTMLFormElement>(null);
  const recheck = () => {
    const bad = formRef.current?.querySelectorAll<HTMLInputElement>("input:invalid, textarea:invalid") ?? [];
    setMissing([...new Set([...bad].map((el) => el.name))]);
  };
  useEffect(() => {
    if (checked) recheck(); // the date and the hour are state, not typing
  }, [checked, date, slot, legal, kaspiOther]);
  const fieldName: Record<string, string> = { date: t.date, slot: t.slot, name: t.name, phone: t.phone, email: "E-mail", kaspiPhone: t.kaspiPhone, org: t.org };
  // Submit by hand: <form action> would reset every field even when the server only returns validation errors.
  // The browser's own bubbles are off (noValidate): empty or wrong fields turn red with a line under them, the first one in view
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setChecked(true);
    recheck();
    const bad = form.querySelector<HTMLElement>("input:invalid, select:invalid, textarea:invalid");
    if (bad) {
      bad.scrollIntoView({ block: "center" });
      bad.focus({ preventScroll: true });
      return;
    }
    const fd = new FormData(form);
    startTransition(() => action(fd));
  };

  const day = almatyDay(new Date(data.asOf));
  const all = withStock(data.stock); // with the varieties the seller added on the CRM's Склад
  const lineOf = (v: Variety) => productOf(v, data.stock);
  const chosen = all.filter((v) => picks[v.slug] && lineOf(v));
  // no date yet: the 100 % discount shows if the season's last pickup day still allows it; an early date takes it off
  const q = quote(data, linesFromPicks(picks, chosen, data.stock).lines, pct, day, date || data.season.pickupTo);
  const slots = slotsFor(data.season, date, day);
  // a line's price: classics by the whole order's size, doubles at the season's own (09.12.2026)
  const priceOfLine = (productId: string) => q.lines.find((l) => l.productId === productId)?.pricePerStem ?? null;
  const firstDay = day > data.season.pickupFrom ? day : data.season.pickupFrom;
  const blocked = pending || !q.lines.length || q.missingStems > 0 || q.closed || q.negotiable || q.overStock.length > 0 || !!q.white;
  const due = data.season.balanceDue?.split("-").reverse().join("."); // «15.02.2027»

  return (
    <form ref={formRef} onSubmit={submit} onInput={() => checked && recheck()} noValidate data-checked={checked || undefined} className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="picks" value={serializePicks(Object.fromEntries(chosen.map((v) => [v.slug, picks[v.slug]])))} />
      {prefillToken && <input type="hidden" name="c" value={prefillToken} />}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

      <div className="grid gap-8">

        <section className="rounded-2xl border border-line p-5" aria-labelledby="items-title">
          <h2 id="items-title" className="text-lg">{t.itemsTitle}</h2>
          {chosen.length ? (
            <>
              <ul className="mt-2 divide-y divide-line">
                {chosen.map((v) => {
                  const s = lineOf(v)!;
                  const stems = picks[v.slug] * data.season.packSize;
                  const p = priceOfLine(s.productId);
                  return (
                    <li key={v.slug} className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-3 sm:grid-cols-[4rem_minmax(0,1fr)_auto]">
                      {photos[v.slug] ? (
                        // the box clips the file's strip with the mark (lib/photo-band.ts)
                        <span className="row-span-2 size-16 overflow-hidden rounded-xl sm:row-span-1">
                          <Image src={photos[v.slug]!} alt="" sizes="64px" className="block w-full object-cover" style={banded()} />
                        </span>
                      ) : (
                        <span className="row-span-2 size-16 rounded-xl sm:row-span-1" style={{ background: COLOR_HEX[v.color] }} />
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold">
                          <VarietyNo n={v.no} />
                          {v.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-2 text-sm text-muted">
                          <ColorDot hex={COLOR_HEX[v.color]} /> {labels[s.productId]}
                        </p>
                        {p !== null && (
                          <p className="mt-0.5 text-sm tabular-nums">
                            {fmt(t.stems, { n: stems })} × {tenge(p)} = {tenge(stems * p)}
                          </p>
                        )}
                      </div>
                      <div className="col-start-2 flex items-center gap-1 sm:col-start-3">
                        <div className="w-40">
                          <PickStepper slug={v.slug} group={groupOf(v, all, data.stock)} max={s.maxPacks ?? 0} limit={limitOf(s, data.season.packSize)} pack={data.season.packSize} label={v.name} t={t} />
                        </div>
                        <button
                          type="button"
                          onClick={() => setPick(v.slug, 0)}
                          aria-label={fmt(t.remove, { label: v.name })}
                          title={fmt(t.remove, { label: v.name })}
                          className="grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-up-bg hover:text-up"
                        >
                          <Icon name="trash" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-xs text-muted">{fmt(t.packHint, { pack: data.season.packSize })}</p>
              <Link href={catalogHref} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent">
                + {t.addMore}
              </Link>
            </>
          ) : (
            <div className="mt-3 rounded-xl bg-surface p-5 text-center">
              <p className="text-muted">{t.empty}</p>
              <Link href={catalogHref} className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-5 text-sm font-semibold text-white hover:bg-accent-dark">
                {t.toCatalog}
              </Link>
            </div>
          )}
        </section>

        {/* nothing is paid on the site (10.12.2026): the manager confirms the booking and issues the Kaspi invoice for the picked % */}
        <section className="rounded-2xl border border-line p-5" aria-labelledby="pay-title">
          <h2 id="pay-title" className="text-lg">{t.prepayTitle}</h2>
          {/* a slider with the % large and the sums beside it: Nikita chose it over a row of nine numbers (17.12.2026) */}
          <div className="mt-4 rounded-2xl bg-surface p-4 sm:p-5">
            <p id="pct-title" className="text-sm font-medium text-muted">
              {t.prepayPct}
            </p>
            {/* the sums go under the % as a whole when the line is too narrow for both (Kazakh on a small phone) */}
            <div className="mt-1.5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
              <p aria-hidden="true" className="font-display text-4xl leading-none font-extrabold whitespace-nowrap text-accent-dark tabular-nums">
                {pct}&nbsp;%
              </p>
              {q.total > 0 && (
                <dl className="ml-auto grid gap-1 text-right text-sm whitespace-nowrap tabular-nums">
                  <div>
                    <dt className="inline text-muted">{t.prepayWord} </dt>
                    <dd className="inline font-semibold">{tenge(q.prepayment)}</dd>
                  </div>
                  <div>
                    <dt className="inline text-muted">{t.restWord} </dt>
                    <dd className="inline font-semibold">{tenge(q.remainder)}</dd>
                  </div>
                </dl>
              )}
            </div>
            <input
              type="range"
              name="pct"
              min={pcts[0]}
              max={pcts.at(-1)}
              step={pcts[1] - pcts[0] || 1}
              value={pct}
              onChange={(e) => setPct(Number(e.target.value))}
              aria-labelledby="pct-title"
              aria-valuetext={`${pct} %`}
              className="range mt-4 w-full"
              style={{ "--p": (pct - pcts[0]) / (pcts.at(-1)! - pcts[0] || 1) } as CSSProperties}
            />
            {/* the steps under the track, centred on the thumb's stops (the track's ends are half a thumb in): a tap sets one */}
            <div aria-hidden="true" className="flex h-7 justify-between px-3.5">
              {pcts.map((p, i) => (
                <button key={p} type="button" tabIndex={-1} onClick={() => setPct(p)} className={`relative w-0 ${i % 2 ? "max-[359px]:invisible" : ""}`}>
                  <span
                    className={`absolute top-0 left-1/2 -translate-x-1/2 px-1 py-1 text-xs whitespace-nowrap tabular-nums ${p === pct ? "font-bold text-accent-dark" : "text-muted"}`}
                  >
                    {p}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <p className="mt-3 text-sm text-muted">
            {t.bookHint}
            {due && ` ${fmt(t.restBy, { date: due })}`}
          </p>
          {/* the 100 % discount as an advert (review 12.11.2026, Ц4) */}
          {discount && <p className="mt-2 text-base font-bold text-accent">{discount}</p>}
        </section>

        <fieldset className="grid gap-x-5 gap-y-4 rounded-2xl border border-line p-5 sm:grid-cols-2">
          <legend className="px-1 text-lg font-semibold">{t.pickupTitle}</legend>
          {/* one line over both columns, so the calendar and the hours start level under their labels */}
          {day < data.season.pickupFrom ? (
            <p className="flex items-center gap-2 rounded-xl bg-mint px-3 py-2.5 text-sm font-medium text-accent-dark sm:col-span-2">
              <Icon name="calendar" className="size-5 shrink-0 text-accent" /> {pickupNote}
            </p>
          ) : (
            <p className="text-sm text-muted sm:col-span-2">{t.dateHint}</p>
          )}
          {/* not a <label>: the calendar is many buttons. The field itself is the hidden input, so an empty date is caught like any other */}
          <div className="group/field grid content-start gap-1.5 text-sm">
            <span className="font-medium">
              {t.date}
              <span aria-hidden="true" className="text-up"> *</span>
            </span>
            <PickupCalendar min={firstDay} max={data.season.pickupTo} value={date} onChange={setDate} t={t} />
            <input type="text" inputMode="none" name="date" required value={date} onChange={() => {}} tabIndex={-1} aria-hidden="true" className="sr-only" />
            <span className="hidden text-xs font-medium text-up in-data-checked:group-has-invalid/field:block">{t.errors.date}</span>
          </div>
          {/* beside the calendar: the hours as buttons (one tap) and how the order is taken, so the column is about as tall as the month */}
          <div className="grid content-start gap-4">
            <div role="radiogroup" aria-label={t.slot} className="group/field grid content-start gap-1.5 text-sm">
              <span className="font-medium">
                {t.slot}
                <span aria-hidden="true" className="text-up"> *</span>
              </span>
              {slots.length ? (
                // a usual day's three hours stand in a column; a peak day's five take two columns and the same three rows, the odd last one across both
                <div className={`grid gap-2 ${slots.length > 3 ? "grid-cols-2" : ""}`}>
                  {slots.map((s) => (
                    <label
                      key={s}
                      className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border font-semibold tabular-nums has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/40 ${
                        slots.length > 3 ? "last:odd:col-span-2" : ""
                      } ${s === slot ? "border-accent bg-accent text-white" : "border-line bg-white hover:bg-mint in-data-checked:group-has-invalid/field:border-up"}`}
                    >
                      <input type="radio" name="slot" value={s} required checked={s === slot} onChange={() => setSlot(s)} className="sr-only" />
                      {s}
                    </label>
                  ))}
                </div>
              ) : (
                // as tall as the three usual slots on a wide screen: picking a day doesn't move what is below
                <p className="grid min-h-11 place-items-center rounded-xl border border-dashed border-line px-3 text-center text-muted sm:min-h-[9.25rem]">{t.slotFirst}</p>
              )}
              <span className="hidden text-xs font-medium text-up in-data-checked:group-has-invalid/field:block">{t.errors.slot}</span>
            </div>
            <fieldset className="grid gap-2 text-sm">
              <legend className="mb-1.5 font-medium">{t.method}</legend>
              {(["self", "delivery"] as const).map((m) => (
                <label key={m} className="flex min-h-11 items-center gap-3">
                  <input type="radio" name="method" value={m} defaultChecked={m === "self"} className="size-5 accent-accent" />
                  {m === "self" ? t.self : t.delivery}
                </label>
              ))}
              <p className="text-xs text-muted">{t.deliveryNote}</p>
            </fieldset>
          </div>
        </fieldset>

        <fieldset className="grid gap-4 rounded-2xl border border-line p-5 sm:grid-cols-2">
          <legend className="px-1 text-lg font-semibold">{t.contactsTitle}</legend>
          <Field label={t.companyOptional}>
            <input name="company" maxLength={200} autoComplete="organization" defaultValue={client?.company} className={inputCls} />
          </Field>
          <Field label={t.name} error={t.errors.name}>
            <input name="name" required maxLength={200} autoComplete="name" defaultValue={client?.name} className={inputCls} />
          </Field>
          <Field label={t.phone} error={t.errors.phone}>
            <PhoneInput defaultValue={client?.phone} />
          </Field>
          <Field label={t.email} hint={t.emailHint} error={t.errors.email} optional>
            <input type="email" name="email" maxLength={200} pattern="[^\s@]+@[^\s@]+\.[^\s@.]{2,}" autoComplete="email" inputMode="email" className={inputCls} />
          </Field>
          <label className="flex min-h-11 items-center gap-3 text-sm sm:col-span-2">
            <input type="checkbox" checked={!kaspiOther} onChange={(e) => setKaspiOther(!e.target.checked)} className="size-5 accent-accent" />
            {t.kaspiSame}
          </label>
          {kaspiOther && (
            <Field label={t.kaspiPhone} error={t.errors.kaspi}>
              <PhoneInput name="kaspiPhone" />
            </Field>
          )}
          <fieldset className="grid gap-1.5 text-sm sm:col-span-2">
            <legend className="mb-1.5 font-medium">{t.legal}</legend>
            <div className="flex flex-wrap gap-x-4">
              {(["person", "legal"] as const).map((l) => (
                <label key={l} className="flex min-h-11 items-center gap-2">
                  <input type="radio" name="legal" value={l} checked={legal === l} onChange={() => setLegal(l)} className="size-5 accent-accent" />
                  {l === "person" ? t.person : t.legalEntity}
                </label>
              ))}
            </div>
          </fieldset>
          {/* a legal entity names itself and nothing more; the manager gets word of it and asks the rest (call 14.12.2026) */}
          {legal === "legal" && (
            <Field label={t.org} error={t.errors.org}>
              <input name="org" required maxLength={200} autoComplete="organization" className={inputCls} />
            </Field>
          )}
          <div className="sm:col-span-2">
            <Field label={t.comment}>
              <textarea name="comment" rows={3} maxLength={1000} className={`${inputCls} py-2`} />
            </Field>
          </div>
        </fieldset>
      </div>

      <aside className="rounded-2xl bg-surface p-5 lg:sticky lg:top-24" aria-labelledby="summary-title">
        <h2 id="summary-title" className="text-lg">{t.summaryTitle}</h2>
        <dl className="mt-4 grid gap-3">
          <div>
            <dt className="text-sm text-muted">{t.total}</dt>
            <dd className="font-display text-3xl font-extrabold tabular-nums">{tenge(q.total)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3 border-t border-line pt-3">
            <dt className="text-sm">{fmt(t.flowers, { n: q.stems })}</dt>
            <dd className="font-semibold tabular-nums">{tenge(q.subtotal)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-sm">{fmt(t.prepay, { pct })}</dt>
            <dd className="font-semibold tabular-nums">{tenge(q.prepayment)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <dt className="text-sm">{t.rest}</dt>
            <dd className="font-semibold tabular-nums">{tenge(q.remainder)}</dd>
          </div>
        </dl>
        {q.lines.some((l) => l.type === "classic" || !data.season.doublePrice) && (
          <PriceLadder bands={bandsOn(data.priceGrid, almatyDay(new Date(data.asOf)))} neg={data.season.negotiableFrom ?? 0} pack={data.season.packSize} stems={q.stems} t={t.ladder} className="mt-4" />
        )}

        <p className="mt-4 text-sm" aria-live="polite">
          {q.closed ? (
            <span className="text-warn">{t.errors.closed}</span>
          ) : !q.lines.length ? (
            <span className="text-muted">{t.empty}</span>
          ) : q.missingStems > 0 ? (
            <span className="text-warn">{fmt(t.toMin, { n: q.missingStems, min: data.season.minStems })}</span>
          ) : q.negotiable ? (
            <span className="text-warn">{fmt(t.negotiable, { n: num(data.season.negotiableFrom) })}</span>
          ) : q.white ? (
            <span className="text-warn">{fmt(t.whiteOver, { every: q.white.every, stems: num(q.white.every * data.season.packSize), n: q.white.packs, max: q.white.max })}</span>
          ) : null}
        </p>

        {state?.errors.length || state?.message ? (
          <div role="alert" className="mt-4 rounded-xl bg-up-bg p-3 text-sm text-up">
            <ul className="grid gap-1">
              {state.message && <li>{state.message}</li>}
              {state.errors.map((e) => (
                <li key={e}>
                  {e === "stock"
                    ? fmt(t.errors.stock, { labels: (state.overStock ?? []).map((id) => labels[id]).join(", ") })
                    : fmt(t.errors[e], { min: data.season.minStems, every: data.season.whiteEvery ?? 0 })}
                </li>
              ))}
            </ul>
            {state.waText && (
              <a href={waLink(state.waText)} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold underline">
                <Icon name="whatsapp" /> {t.sendWa}
              </a>
            )}
          </div>
        ) : null}

        <button type="submit" disabled={blocked} className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-accent px-5 font-semibold text-white hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-40">
          {pending ? t.sending : t.submitBook}
        </button>
        {checked && missing.length > 0 && (
          <p role="alert" className="mt-3 text-sm font-medium text-up">
            {fmt(t.errors.missing, { fields: missing.map((n) => fieldName[n] ?? n).join(", ") })}
          </p>
        )}
        <p className="mt-3 text-xs text-muted">{t.noPay}</p>
      </aside>
    </form>
  );
}

// The pickup days as a calendar where a day outside the season's window can't be tapped. The phone's own date picker let
// such a day be chosen and then offered no time, which read as a broken site (Алиям 09.12.2026)
function PickupCalendar({ min, max, value, onChange, t }: { min: string; max: string; value: string; onChange: (day: string) => void; t: Dict["calc"] }) {
  const [ym, setYm] = useState((value || min).slice(0, 7)); // the month on show, "2027-02"
  const [y, m] = ym.split("-").map(Number);
  const shift = (by: number) => setYm(new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7));
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const blanks = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7; // the week starts on Monday
  // an arrow with no month behind it is hidden, not greyed: its place stays, so the month's name keeps the middle
  const arrow = "grid size-10 place-items-center rounded-full hover:bg-mint disabled:invisible";
  return (
    <div className="rounded-xl border border-line bg-white p-3 in-data-checked:group-has-invalid/field:border-up">
      <div className="flex items-center justify-between">
        <button type="button" onClick={() => shift(-1)} disabled={ym <= min.slice(0, 7)} aria-label={t.prevMonth} className={arrow}>
          <Icon name="chevron" className="size-4.5 rotate-90" strokeWidth={2.2} />
        </button>
        <p className="text-base font-semibold" aria-live="polite">
          {t.months[m - 1]} {y}
        </p>
        <button type="button" onClick={() => shift(1)} disabled={ym >= max.slice(0, 7)} aria-label={t.nextMonth} className={arrow}>
          <Icon name="chevron" className="size-4.5 -rotate-90" strokeWidth={2.2} />
        </button>
      </div>
      <div className="mt-2 grid grid-cols-7 justify-items-center gap-y-1 text-center">
        {t.weekdays.map((w) => (
          <span key={w} className="pb-1 text-xs font-medium text-muted">
            {w}
          </span>
        ))}
        {Array.from({ length: blanks }, (_, i) => (
          <span key={i} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const iso = `${ym}-${String(i + 1).padStart(2, "0")}`;
          return (
            <button
              key={iso}
              type="button"
              disabled={iso < min || iso > max}
              aria-pressed={iso === value}
              onClick={() => onChange(iso)}
              // a round day, at most 40 px and never wider than its column (a 320 px phone)
              className={`grid aspect-square w-full max-w-10 place-items-center rounded-full text-[15px] tabular-nums disabled:text-muted/35 ${
                iso === value ? "bg-accent font-semibold text-white" : "font-medium enabled:hover:bg-mint"
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
