import type { ColorId, TulipType } from "../content/colors";
import { lineOf, varietyNo } from "../content/varieties";
import { discounted, prepayDiscount, priceOf, pricePerStem } from "./pricing";
import type { SeasonCurrent, StockItem } from "./season";

export type OrderLine = { productId: string; packs: number };
export type QuoteLine = OrderLine & { color: ColorId; type: TulipType; stems: number; pricePerStem: number; sum: number };

export type Quote = {
  lines: QuoteLine[]; // at the grid price
  stems: number;
  subtotal: number; // the lines at the grid price
  discount: { pct: number; amount: number }; // the 100 % prepayment discount, «Скидка 10 % за 100 % предоплату»
  total: number;
  prepayment: number;
  remainder: number;
  missingStems: number;
  negotiable: boolean; // «от 50 000 шт цена договорная»: no order online, the client writes to Tatiana
  overStock: string[];
  unknown: string[];
  closed: boolean;
  white: { packs: number; max: number; every: number } | null; // white over 1 pack per `every` packs of the order (client 17.12.2026): no order online
};

export const prepaymentAmount = (total: number, pct: number) => Math.ceil((total * pct) / 100);

export function quote(
  season: Pick<SeasonCurrent, "season" | "priceGrid" | "stock">, // the pack and the minimum are the CRM's (min_order_scope = total)
  order: OrderLine[],
  pct: number,
  day: string,
  pickupDate: string | null = null, // the 100 % discount needs it; none yet, no discount
): Quote {
  const known: Omit<QuoteLine, "pricePerStem" | "sum">[] = [];
  const overStock: string[] = [];
  const unknown: string[] = [];

  for (const { productId, packs } of order) {
    if (packs <= 0) continue;
    const s = season.stock.find((x) => x.productId === productId);
    if (!s) {
      unknown.push(productId);
      continue;
    }
    if (s.status === "none" || (s.maxPacks !== undefined && packs > s.maxPacks)) overStock.push(productId);
    known.push({ productId, packs, color: s.color, type: s.type, stems: packs * season.season.packSize });
  }

  // classics by the size of the whole order, doubles counted in it (27.11.2026); a double at the season's own price, if any (09.12.2026)
  const all = known.reduce((a, l) => a + l.stems, 0);
  const price = pricePerStem(season.priceGrid, all, day);
  // closed after the last price period, and while the CRM's season is not «open» (it refuses the order then, 08.12.2026)
  const closed = (price === null || !season.season.saleOpen) && known.length > 0;
  const lines: QuoteLine[] =
    price === null
      ? []
      : known.map((l) => {
          const p = priceOf(l.type, price, season.season.doublePrice);
          return { ...l, pricePerStem: p, sum: l.stems * p };
        });
  const stems = lines.reduce((a, l) => a + l.stems, 0);
  const subtotal = lines.reduce((a, l) => a + l.sum, 0);
  const negotiableFrom = season.season.negotiableFrom ?? 0;
  const off = prepayDiscount(season.season.discount, pct, day, pickupDate);
  const saved = lines.reduce((a, l) => a + l.stems * (l.pricePerStem - discounted(l.pricePerStem, off)), 0);
  const total = subtotal - saved;
  const prepayment = prepaymentAmount(total, pct);
  return {
    lines,
    stems,
    subtotal,
    discount: { pct: off, amount: saved },
    total,
    prepayment,
    remainder: total - prepayment,
    missingStems: Math.max(0, season.season.minStems - stems),
    negotiable: negotiableFrom > 0 && all >= negotiableFrom,
    overStock,
    unknown,
    closed,
    white: whiteOver(known, season.season.whiteEvery ?? 0),
  };
}

// white packs above 1 per `every` packs of the whole order → how many and how many may be, else null; the CRM refuses
// such an order the same way (crm lib/settings.ts whiteOver)
function whiteOver(lines: { color: string; packs: number }[], every: number) {
  const white = lines.filter((l) => l.color === "white").reduce((a, l) => a + l.packs, 0);
  const max = Math.floor(lines.reduce((a, l) => a + l.packs, 0) / every);
  return every > 0 && white > max ? { packs: white, max, every } : null;
}

// «Не больше N шт. в одном заказе» for a line the CRM limits, in flowers; undefined = no limit to tell about
export const limitOf = (s: Pick<StockItem, "limited" | "maxPacks"> | undefined, pack: number) => (s?.limited ? (s.maxPacks ?? 0) * pack : undefined);

// The catalog order: variety slug → packs. The CRM sells products: a variety goes to its own one (lineOf), varieties of one
// product add up to one line; the variety names reach Tatiana in the order comment (spec §14).
export type Picks = Record<string, number>;
type VarietyRef = { slug: string; name: string; color: ColorId; type: TulipType; no?: number };

export function linesFromPicks(picks: Picks, varieties: VarietyRef[], stock: Pick<StockItem, "productId" | "color" | "type" | "varieties">[]) {
  const packs = new Map<string, number>();
  const sorts: { name: string; packs: number }[] = [];
  for (const v of varieties) {
    const n = picks[v.slug];
    const s = n ? lineOf(v, stock) : undefined;
    if (!s) continue;
    packs.set(s.productId, (packs.get(s.productId) ?? 0) + n);
    sorts.push({ name: v.no ? `${varietyNo(v.no)} ${v.name}` : v.name, packs: n }); // «09 Strong Love»: the shelf number
  }
  return { lines: [...packs].map(([productId, n]): OrderLine => ({ productId, packs: n })), sorts };
}

// "slug:3,slug:1" — picks as they travel in a form field; null if malformed
export function parsePicks(s: string): Picks | null {
  const out: Picks = {};
  if (!s) return out;
  for (const part of s.split(",")) {
    const m = /^([a-z0-9-]{1,60}):(\d{1,3})$/.exec(part);
    if (!m) return null;
    out[m[1]] = Number(m[2]);
  }
  return out;
}

export const serializePicks = (p: Picks) =>
  Object.entries(p)
    .filter(([, n]) => n > 0)
    .map(([slug, n]) => `${slug}:${n}`)
    .join(",");

const SLOTS = ["08:00–12:00", "12:00–15:00", "15:00–18:00"];
const PEAK_SLOTS = [...SLOTS, "18:00–21:00", "21:00–23:00"];

// Pickup hours: 8:00–18:00, from peakHoursFrom until 8 March — till 23:00.
// today: the season's window may open months before the peak (from the day orders open), but never in the past
export function slotsFor(season: SeasonCurrent["season"], date: string, today: string): string[] {
  if (!date || date < today || date < season.pickupFrom || date > season.pickupTo) return [];
  return season.peakHoursFrom && date >= season.peakHoursFrom ? PEAK_SLOTS : SLOTS;
}
