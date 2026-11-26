import { cacheLife, cacheTag } from "next/cache";
import { connection } from "next/server";
import type { ColorId, TulipType } from "../content/colors";
import { crmGet } from "./crm";

export type PrepaymentPct = 40 | 60 | 80 | 100;
export type PrepayDiscount = { pct: number; minDays: number };
export type StockStatus = "many" | "few" | "none";

// One price per flower for classic and double and for any prepayment, by the whole order's size: from minStems on (27.11.2026)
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
};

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
  };
  asOf: string;
  priceGrid: PriceRow[];
  stock: StockItem[];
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
export const TERMS: Terms = { pack: 30, min: 150 };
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
