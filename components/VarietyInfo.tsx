import type { StaticImageData } from "next/image";
import type { ReactNode } from "react";
import { SHADE_HEX } from "@/content/colors";
import { waLink } from "@/content/site";
import { VARIETY_PHOTOS } from "@/content/variety-photos";
import type { Variety } from "@/content/varieties";
import { getDict } from "@/lib/dict";
import { tenge } from "@/lib/format";
import { almatyDay, bandsOn } from "@/lib/pricing";
import { getSeason } from "@/lib/season";
import type { StockStatus } from "@/lib/season";
import { Gallery } from "./Gallery";
import { Icon } from "./icons";
import { Photo } from "./Photo";
import { PickStepper } from "./Picks";
import { PriceLadder } from "./PriceLadder";
import { ShareButton } from "./ShareButton";
import { ButtonLink, ColorDot, StockBadge } from "./ui";

// The variety's photos with the credit under them (or a placeholder): in the catalog's window and on its page
export async function VarietyPhotos({ v, photos, ratio, sizes, priority, className }: { v: Variety; photos: StaticImageData[]; ratio: "4/5" | "1/1"; sizes: string; priority?: boolean; className?: string }) {
  const { t } = await getDict();
  const slides = photos.length
    ? photos.map((p, n) => (
        <Photo key={p.src} label={n ? `${v.name}, ${n + 1}` : v.name} src={p} priority={priority && !n} ratio={ratio} sizes={sizes} className={className} />
      ))
    : [<Photo key="" label={t.photos.bud} ratio={ratio} swatch={SHADE_HEX[v.shades[0]]} className={className} />];
  return (
    <>
      <Gallery slides={slides} thumbs={photos} label={v.name} t={{ prev: t.variety.prevPhoto, next: t.variety.nextPhoto }} />
      {/* the credit is for the photos built into the site, not for the seller's own from the Склад */}
      {photos.length > 0 && photos === VARIETY_PHOTOS[v.slug] && v.slug !== "cheers" && <p className="mt-2 text-xs text-muted">{t.variety.photoCredit}</p>}
    </>
  );
}

// Everything under a variety's name: on its page and in the catalog's window. price, from: the tag of lib/pricing.ts tagPrice (a classic's
// «от» lowest price, a double's own); limit: the CRM's cap per order for the variety's line, in flowers
export async function VarietyInfo({ v, status, max, limit, pack, group, price, from }: { v: Variety; status: StockStatus; max: number; limit?: number; pack: number; group: string[]; price: number; from: boolean }) {
  const { t, lang, href } = await getDict();
  const { season, asOf, priceGrid } = await getSeason();
  const ladder = v.type === "classic" || !season.doublePrice;
  const [shade] = v.shades;
  const rows: [string, ReactNode][] = [
    [t.variety.color, [t.colors[shade], v.shades.length > 1 && t.sorta.ui.twoTone.toLocaleLowerCase(t.locale)].filter(Boolean).join(", ")],
    [t.variety.type, t.types[v.type]],
  ];
  return (
    <>
      <p className="mt-2 flex items-center gap-2 text-muted">
        <ColorDot hex={SHADE_HEX[shade]} className="size-4" /> {t.colors[shade]} · {t.types[v.type].toLocaleLowerCase(t.locale)}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <StockBadge status={status} t={t.stock} className="text-base" below={season.stockManyAbove} id={`few-info-${v.slug}`} />
        <span className="text-sm">{t.variety.priceToday(from ? t.home.priceFromValue(tenge(price)) : tenge(price))}</span>
      </div>

      {v.description[lang] && <p className="mt-4">{v.description[lang]}</p>}

      {status !== "none" && (
        <div className="mt-6 max-w-xs">
          <PickStepper slug={v.slug} group={group} max={max} limit={limit} pack={pack} label={v.name} t={t.calc} />
        </div>
      )}

      {ladder && <PriceLadder bands={bandsOn(priceGrid, almatyDay(new Date(asOf)))} neg={season.negotiableFrom ?? 0} pack={pack} t={t.calc.ladder} className="mt-6 max-w-sm" />}

      <dl className="mt-6 grid gap-2 text-sm">
        {rows.map(([k, val]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-line pb-2">
            <dt className="text-muted">{k}</dt>
            <dd>{val}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 rounded-xl bg-surface p-4 text-sm text-muted">{t.variety.note}</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={waLink(t.wa.variety(t.product(v.color, v.type)))} variant="secondary">
          <Icon name="whatsapp" /> {t.variety.ask}
        </ButtonLink>
        {/* the variety's own page even from the catalog's window: there is no other way to it (Nikita 13.12.2026) */}
        <ShareButton label={t.variety.share} copied={t.variety.copied} title={t.meta.variety(v.name, t.product(v.color, v.type))} url={href(`/tulpan/sorta/${v.slug}`)} />
      </div>
    </>
  );
}
