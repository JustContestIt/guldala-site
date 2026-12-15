import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { SHADE_HEX } from "@/content/colors";
import type { Variety } from "@/content/varieties";
import { getDict } from "@/lib/dict";
import { fmt } from "@/lib/i18n";
import type { StockStatus } from "@/lib/season";
import { Icon } from "./icons";
import { Photo } from "./Photo";
import { PickStepper } from "./Picks";
import { ColorDot, StockBadge, VarietyNo } from "./ui";

// max: packs left for this variety's color × type (shared by every variety of that color); limit: the CRM's cap per order
// for that line, in flowers (white, 09.12.2026); group: the slugs of that line's varieties, the CRM's own ones too;
// photos: content/variety-photos.ts photosOf; below: season.stockManyAbove, for «Осталось меньше N шт» on a tap.
// Links go to the variety's page; the catalog catches a plain click and opens the variety in a window instead
type Props = { v: Variety; status: StockStatus; max: number; limit?: number; pack: number; group: string[]; photos: StaticImageData[]; below?: number };

export async function VarietyCard({ v, status, max, limit, pack, group, photos, below }: Props) {
  const { lang, t, href } = await getDict();
  const page = href(`/tulpan/sorta/${v.slug}`);
  const [photo] = photos;
  return (
    // two in a row on a phone, so there the card is the photo, the name, the stock and the stepper; tags and the description
    // are in the variety's window. Smaller cards show more of the season at once (09.12.2026)
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <div className="relative">
        {/* square like the photos everywhere: 4:3 cut the buds off on a computer (Nikita 12.12.2026) */}
        <Link href={page} tabIndex={-1} aria-hidden="true">
          <Photo
            label={photo ? v.name : t.photos.varietyCard}
            src={photo}
            swatch={SHADE_HEX[v.shades[0]]}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="aspect-square rounded-none!"
          />
        </Link>
        {/* clients didn't see that a variety has more photos than the one in the card (Artyom 27.11.2026): a green label on the photo */}
        {photos.length > 1 && (
          <Link
            href={page}
            className="absolute bottom-2 left-2 inline-flex min-h-8 items-center gap-0.5 rounded-full bg-accent px-3 text-xs font-semibold text-white shadow-sm hover:bg-accent-dark"
          >
            <span className="sr-only">{v.name}: </span>
            {fmt(t.sorta.ui.morePhotos, { n: photos.length - 1 })}
            <Icon name="chevron" className="size-3.5 -rotate-90" strokeWidth={2.4} />
          </Link>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <h3 className="text-base leading-snug sm:text-lg">
          <Link href={page} className="hover:text-accent">
            <VarietyNo n={v.no} />
            {v.name}
          </Link>
        </h3>
        {/* the color and the type are the group and the tab the card stands in */}
        {v.shades.length > 1 && (
          <p className="mt-2 max-sm:hidden">
            <span className="rounded-md bg-surface px-2 py-1 text-[11px] font-semibold tracking-wide text-muted uppercase">{t.sorta.ui.twoTone}</span>
          </p>
        )}
        <p className="mt-2 line-clamp-2 text-sm text-muted max-sm:hidden">{v.description[lang]}</p>
        {/* right above the button, so the labels of one row stand on one line however long the descriptions are (12.12.2026);
            «В наличии» too: taken off 12.12, back by Nikita's word 13.12 */}
        <div className="mt-auto pt-3 sm:pt-4">
          <p className="mb-2">
            <StockBadge status={status} t={t.stock} below={below} id={`few-card-${v.slug}`} />
          </p>
          {status !== "none" && <PickStepper slug={v.slug} group={group} max={max} limit={limit} pack={pack} label={v.name} t={t.calc} />}
        </div>
      </div>
    </article>
  );
}

// One line of the catalog's list view; on a phone the stock and the stepper wrap to a second line
export async function VarietyRow({ v, status, max, limit, pack, group, photos: [photo], below }: Props) {
  const { t, href } = await getDict();
  const page = href(`/tulpan/sorta/${v.slug}`);
  return (
    <article className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5">
      <Link href={page} tabIndex={-1} aria-hidden="true" className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-mint">
        {photo ? <Image src={photo} alt="" fill sizes="56px" className="object-cover" /> : <ColorDot hex={SHADE_HEX[v.shades[0]]} className="size-6" />}
      </Link>
      <div className="min-w-0 flex-1 basis-40">
        <h3 className="text-base leading-snug">
          <Link href={page} className="hover:text-accent">
            <VarietyNo n={v.no} />
            {v.name}
          </Link>
        </h3>
        <p className="mt-0.5 text-xs text-muted">
          {t.colors[v.shades[0]]} · {t.types[v.type].toLocaleLowerCase(t.locale)}
        </p>
      </div>
      {/* at the right edge, so the button stands in one place with or without a label beside it */}
      <div className="flex w-full items-center justify-between gap-3 sm:ml-auto sm:w-auto">
        <StockBadge status={status} t={t.stock} below={below} id={`few-row-${v.slug}`} />
        {status !== "none" && (
          <div className="ml-auto w-40 shrink-0">
            <PickStepper slug={v.slug} group={group} max={max} limit={limit} pack={pack} label={v.name} t={t.calc} />
          </div>
        )}
      </div>
    </article>
  );
}
