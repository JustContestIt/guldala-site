import type { TulipType } from "../content/colors";
import type { PrepayDiscount, PrepaymentPct, PriceRow } from "./season";

export const PREPAYMENTS: PrepaymentPct[] = [40, 60, 80, 100];

// Calendar day in Almaty as YYYY-MM-DD, so price periods switch at local midnight
export function almatyDay(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Almaty" }).format(d);
}

// The grid of the period `day` falls in, smallest order first; after the last period the last one stays on show (sale closed)
export function bandsOn(grid: PriceRow[], day: string): PriceRow[] {
  const ends = [...new Set(grid.map((r) => r.periodEnd))].sort();
  const end = ends.find((e) => day <= e) ?? ends.at(-1);
  return grid.filter((r) => r.periodEnd === end).sort((a, b) => a.minStems - b.minStems);
}

// A flower of `type` when a classic costs `classic`: a double has the season's own fixed price, if it has one
// (crm lib/calc.ts stemPrice, 09.12.2026)
export const priceOf = (type: TulipType, classic: number, doublePrice = 0) => (type === "double" && doublePrice > 0 ? doublePrice : classic);

// What a price tag shows for a flower of `type` today: a double's own fixed price, if the season has one; else the grid's
// lowest price, `from` («от 320 ₸») when the smallest order pays more than that (Nikita 09.12.2026: one number per type)
export function tagPrice(grid: PriceRow[], day: string, type: TulipType, doublePrice = 0): { price: number; from: boolean } {
  if (type === "double" && doublePrice > 0) return { price: doublePrice, from: false };
  const prices = bandsOn(grid, day).map((b) => b.pricePerStem);
  const price = prices.length ? Math.min(...prices) : 0;
  return { price, from: price < (prices[0] ?? 0) };
}

// Price per stem for an order of `stems` flowers placed on `day`, as the CRM counts it (crm lib/calc.ts findRule): the biggest
// «от N шт» the order reaches, the smallest one below it; null once the last price period is over
export function pricePerStem(grid: PriceRow[], stems: number, day: string): number | null {
  if (!grid.some((r) => day <= r.periodEnd)) return null;
  const bands = bandsOn(grid, day);
  return (bands.filter((r) => r.minStems <= stems).at(-1) ?? bands[0]).pricePerStem;
}

// The CRM's rule (crm lib/calc.ts prepayDiscountPct): only 100 %, only at least minDays from the order day to pickup,
// and the same rounding per stem, so the site's total is the CRM's (review 12.11.2026, Ц2)
export function prepayDiscount(d: PrepayDiscount | undefined, pct: number, day: string, pickupDate: string | null): number {
  if (!d || d.pct <= 0 || pct !== 100 || !pickupDate) return 0;
  return Math.round((Date.parse(pickupDate) - Date.parse(day)) / 86_400_000) >= d.minDays ? d.pct : 0;
}
export const discounted = (price: number, offPct: number) => Math.round((price * (100 - offPct)) / 100);
