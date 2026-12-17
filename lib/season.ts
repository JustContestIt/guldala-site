import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import type { ColorId, TulipType } from "../content/colors";
import { crmGet } from "./crm";

export type PrepayDiscount = { pct: number; minDays: number };
export type StockStatus = "many" | "few" | "none";

// The classic's price per flower for any prepayment, by the whole order's size: from minStems on (27.11.2026); a double
// takes it too unless the season has season.doublePrice
export type PriceRow = {
  periodEnd: string;
  minStems: number;
  pricePerStem: number;
};

export type StockItem = {
  productId: string;
  color: ColorId;
  type: TulipType;
  status: StockStatus;
  maxPacks?: number; // only for the calculator stepper, never shown publicly
  limited?: boolean; // maxPacks is the CRM's limit per order (white, 09.12.2026), not what is left in stock
  varieties?: string[]; // the names in the line's «Сорта внутри» on the CRM's Склад: content/varieties.ts withStock
  number?: number | null; // the variety's catalog number, «09 Strong Love» everywhere (Nikita 15.12.2026); a product is one variety
};

// Every numbered product, on sale or not, by number: the PDF catalog's list, stock never changes it (15.12.2026)
export type CatalogVariety = { number: number; name: string; color: ColorId; type: TulipType; varieties: string[] };

// Response of GET /public/season/current (docs/crm-contract.md)
export type SeasonCurrent = {
  season: {
    id: string;
    name: string;
    saleOpen: boolean;
    peakDate: string;
    pickupFrom: string;
    pickupTo: string;
    peakHoursFrom: string; // "" = no evening hours in this season
    packSize: number; // flowers in a pack: the CRM's Склад setting (review 09.11.2026, К9)
    minStems: number; // the smallest order, in flowers, across colors
    discount: PrepayDiscount; // 100 % prepayment at least minDays before pickup takes pct off (review 12.11.2026, Ц2)
    onlinePay?: boolean; // the CRM has a bank for cards: «pay now» = the card button on the order page, not a Kaspi invoice
    negotiableFrom: number; // from this many flowers the price is agreed with Tatiana, no order online; 0 = never
    doublePrice?: number; // a double (peony-like) tulip costs this at any order size; 0 or none = by priceGrid like a classic
    whiteEvery?: number; // one pack of white per this many packs of the order, whites counted in it; 0 or none = no limit (client 17.12.2026)
    prepayments: number[]; // the prepayment % the client picks from at checkout, smallest first: the CRM's season steps, 20…100 (client 17.12.2026)
    balanceDue?: string | null; // YYYY-MM-DD the rest after the prepayment is paid by, none = at pickup (call 14.12.2026)
    stockManyAbove?: number; // «В наличии» above this many free flowers; «Ограниченное количество» says «меньше N шт» on a tap (15.12.2026)
  };
  asOf: string;
  priceGrid: PriceRow[];
  stock: StockItem[];
  catalog?: CatalogVariety[];
};

// The CRM's answer, at most 60 s old (spec §14); submitOrder drops it with updateTag("season")
export async function cachedSeason(): Promise<SeasonCurrent> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 30, expire: 60 });
  cacheTag("season");
  const s = await crmGet<SeasonCurrent>("/season/current");
  if (!s) throw new Error("CRM has no season");
  return s;
}

// The pack and the minimum for texts: the CRM's, or the usual ones in the static shell and while the CRM is out of reach
export type Terms = { pack: number; min: number };
export const TERMS: Terms = { pack: 20, min: 140 }; // 20 in a pack since 10.12.2026 (stems broke in packs of 30), 140 = 7 packs
export async function terms(): Promise<Terms> {
  try {
    const s = await getSeason();
    return { pack: s.season.packSize, min: s.season.minStems };
  } catch {
    return TERMS;
  }
}

// For pages: never at build time (the CRM isn't reachable there), so callers sit inside <Suspense>
export async function getSeason(): Promise<SeasonCurrent> {
  await connection();
  return cachedSeason();
}
