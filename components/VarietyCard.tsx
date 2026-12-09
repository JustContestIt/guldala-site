import Image from "next/image";
import Link from "next/link";
import { SHADE_HEX } from "@/content/colors";
import { VARIETY_PHOTOS } from "@/content/variety-photos";
import { groupOf, type Variety } from "@/content/varieties";
import { getDict } from "@/lib/dict";
import { fmt } from "@/lib/i18n";
import type { StockStatus } from "@/lib/season";
import { Icon } from "./icons";
import { Photo } from "./Photo";
import { PickStepper } from "./Picks";
import { ColorDot, StockBadge } from "./ui";

// max: packs left for this variety's color × type (shared by every variety of that color).
// Links go to the variety's page; the catalog catches a plain click and opens the variety in a window instead
type Props = { v: Variety; status: StockStatus; max: number };

export async function VarietyCard({ v, status, max }: Props) {
  const { lang, t, href } = await getDict();
  const page = href(`/tulpan/sorta/${v.slug}`);
  const photos = VARIETY_PHOTOS[v.slug] ?? [];
  const [photo] = photos;
  return (
    // two in a row on a phone, so there the card is the photo, the name, the stock and the stepper; tags and the description
    // are in the variety's window. Smaller cards show more of the season at once (09.12.2026)
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
      <div className="relative">
        <Link href={page} tabIndex={-1} aria-hidden="true">
          <Photo
            label={photo ? v.name : t.photos.varietyCard}
            src={photo}
            swatch={SHADE_HEX[v.shades[0]]}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            className="aspect-square rounded-none! sm:aspect-[4/3]"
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
            {v.name}
          </Link>
        </h3>
        <ul className="mt-2 flex flex-wrap gap-1.5 max-sm:hidden">
          {/* the color and the type are the group and the tab the card stands in */}
          {[v.shades.length > 1 ? t.sorta.ui.twoTone : undefined, v.height && t.variety.stemValue(v.height)].filter(Boolean).map((tag) => (
            <li key={tag} className="rounded-md bg-surface px-2 py-1 text-[11px] font-semibold tracking-wide text-muted uppercase">
              {tag}
            </li>
          ))}
        </ul>
        <p className="mt-2 line-clamp-2 text-sm text-muted max-sm:hidden">{v.description[lang]}</p>
        <div className="mt-2 sm:mt-3">
          <StockBadge status={status} t={t.stock} className="max-sm:px-2.5 max-sm:py-1 max-sm:text-xs" />
        </div>
        {status !== "none" && (
          <div className="mt-auto pt-3 sm:pt-4">
            <PickStepper slug={v.slug} group={groupOf(v)} max={max} label={v.name} t={t.calc} />
          </div>
        )}
      </div>
    </article>
  );
}

// One line of the catalog's list view; on a phone the stock and the stepper wrap to a second line
export async function VarietyRow({ v, status, max }: Props) {
  const { t, href } = await getDict();
  const page = href(`/tulpan/sorta/${v.slug}`);
  const [photo] = VARIETY_PHOTOS[v.slug] ?? [];
  return (
    <article className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-black/5">
      <Link href={page} tabIndex={-1} aria-hidden="true" className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-mint">
        {photo ? <Image src={photo} alt="" fill sizes="56px" className="object-cover" /> : <ColorDot hex={SHADE_HEX[v.shades[0]]} className="size-6" />}
      </Link>
      <div className="min-w-0 flex-1 basis-40">
        <h3 className="text-base leading-snug">
          <Link href={page} className="hover:text-accent">
            {v.name}
          </Link>
        </h3>
        <p className="mt-0.5 text-xs text-muted">
          {t.colors[v.shades[0]]} · {t.types[v.type].toLocaleLowerCase(t.locale)}
          {v.height && (
            <>
              {" · "}
              <span className="whitespace-nowrap">{t.variety.stemValue(v.height)}</span>
            </>
          )}
        </p>
      </div>
      <div className="flex w-full items-center justify-between gap-3 sm:w-auto">
        <StockBadge status={status} t={t.stock} />
        {status !== "none" && (
          <div className="w-40">
            <PickStepper slug={v.slug} group={groupOf(v)} max={max} label={v.name} t={t.calc} />
          </div>
        )}
      </div>
    </article>
  );
}
