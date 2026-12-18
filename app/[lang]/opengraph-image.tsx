import { connection } from "next/server";
import { kz } from "@/content/dict/kz";
import { ru } from "@/content/dict/ru";
import { VARIETIES } from "@/content/varieties";
import { tenge } from "@/lib/format";
import { byColor, ogCard, ogSize, ogType } from "@/lib/og";
import { almatyDay, tagPrice } from "@/lib/pricing";
import { cachedSeason } from "@/lib/season";

export const alt = "Guldala";
export const size = ogSize;
export const contentType = ogType;

// Home, and every page without its own card: «от 320 ₸» is today's price from the CRM, the same as the catalog's tags,
// so the card changes with the prices; with the CRM away the card goes without it
export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const t = (await params).lang === "kz" ? kz : ru;
  await connection(); // at request time: the CRM isn't reachable at build
  const s = await cachedSeason().catch(() => null);
  const price = s ? tagPrice(s.priceGrid, almatyDay(new Date(s.asOf)), "classic").price : 0;
  return ogCard(t.home.og.eyebrow, t.home.og.title, byColor(["red", "purple", "yellow", "pink"]), {
    price: price ? t.home.priceFromValue(tenge(price)) : "",
    note: `${t.sorta.count(VARIETIES.length)} · ${t.home.og.note}`,
  });
}
