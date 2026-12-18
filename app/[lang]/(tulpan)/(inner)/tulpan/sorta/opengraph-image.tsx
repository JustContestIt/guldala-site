import { kz } from "@/content/dict/kz";
import { ru } from "@/content/dict/ru";
import { VARIETIES } from "@/content/varieties";
import { byColor, ogCard, ogSize, ogType } from "@/lib/og";

export const alt = "Guldala";
export const size = ogSize;
export const contentType = ogType;

// The catalog: one variety per color
export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const t = (await params).lang === "kz" ? kz : ru;
  return ogCard(t.sorta.count(VARIETIES.length), t.sorta.h1, byColor(["red", "pink", "yellow", "purple"]));
}
