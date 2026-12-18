import Link from "next/link";
import { BackButton } from "@/components/BackButton";
import rows from "@/assets/greenhouse-rows.jpg";
import { Suspense } from "react";
import { Faq } from "@/components/Faq";
import { Icon } from "@/components/icons";
import { OrderSteps } from "@/components/OrderSteps";
import { Photo } from "@/components/Photo";
import { ButtonLink, SectionTitle, StockBadge } from "@/components/ui";
import { COLOR_HEX, type TulipType } from "@/content/colors";
import { waLink } from "@/content/site";
import { groupPhoto } from "@/content/variety-photos";
import { shadesOf } from "@/content/varieties";
import { getDict, pageMeta } from "@/lib/dict";
import { num, tenge } from "@/lib/format";
import { almatyDay, bandsOn, discounted, tagPrice } from "@/lib/pricing";
import { getSeason } from "@/lib/season";

export async function generateMetadata() {
  const { t } = await getDict();
  return pageMeta("/tulpan", t.meta.tulpan.title, t.meta.tulpan.description);
}

export default function TulpanPage() {
  return (
    <Suspense fallback={null}>
      <TulpanBody />
    </Suspense>
  );
}

// Prices and stock; the conditions, the greenhouse and the questions live on the home page
async function TulpanBody() {
  const { t, href } = await getDict();
  const { season, asOf, priceGrid, stock } = await getSeason();
  // one price for any prepayment, by the order's size (27.11.2026); doubles at their own fixed price when the season has
  // one (the December price list, 09.12.2026); the 100 % column with the season's discount (review 12.11.2026, Ц2)
  const day = almatyDay(new Date(asOf));
  const bands = bandsOn(priceGrid, day);
  const off = season.discount?.pct ?? 0;
  const neg = season.negotiableFrom ?? 0;
  const dbl = season.doublePrice ?? 0;
  // a color × type may be several products on the Склад, a variety each (12.12.2026): one card for it, with its best stock
  const RANK = { many: 2, few: 1, none: 0 } as const;
  const lines = stock
    .filter((s, i) => stock.findIndex((x) => x.color === s.color && x.type === s.type) === i)
    .map((s) => ({ ...s, status: stock.filter((x) => x.color === s.color && x.type === s.type).reduce((a, x) => (RANK[x.status] > RANK[a] ? x.status : a), s.status) }))
    // classics first, then doubles, each in the Склад's order: the Склад mixed them (12.12.2026)
    .sort((a, b) => Number(a.type === "double") - Number(b.type === "double"));
  // one number per type: «от 320 ₸» for a classic (the grid beside it has the rest), a double's own price
  const tag = (type: TulipType) => {
    const { price, from } = tagPrice(priceGrid, day, type, dbl);
    return from ? t.home.priceFromValue(tenge(price)) : tenge(price);
  };
  const upTo = (i: number) => {
    const next = bands[i + 1]?.minStems ?? (neg > bands[i].minStems ? neg : 0);
    return next ? num(next - 1) : null;
  };

  return (
    <>
      {/* photo and card share one grid cell: the photo is 56svh (420–600 px) but grows when the card needs more */}
      <section className="grid">
        <Photo
          label={t.photos.tulpanHero}
          src={rows}
          priority
          sizes="(max-width: 639px) 200vw, 100vw"
          position={[50, 60]}
          origin={[50, 87]}
          // the class zooms the page's watermark the same way as the photo, as before; the photo's own origin is the prop
          className="[grid-area:1/1] min-h-[clamp(420px,56svh,600px)] rounded-none max-sm:[&_img]:origin-[50%_87%] max-sm:[&_img]:scale-200"
        />
        <div className="relative [grid-area:1/1] self-end">
          {/* up to xl the card stays clear of «Назад», which floats over the photo's corner */}
          <div className="shell pt-16 pb-8 xl:pt-8">
            <div className="max-w-xl rounded-3xl bg-white p-6 sm:p-8">
              <BackButton href={href("/")} label={t.nav.back} />
              <p className="text-sm font-medium text-accent">
                {t.tulpan.season(season.peakDate.slice(0, 4))} · {season.saleOpen ? t.tulpan.open : t.tulpan.closed}
              </p>
              <h1 className="mt-2 text-3xl leading-tight sm:text-5xl">{t.tulpan.h1}</h1>
              <p className="mt-3 text-muted">{t.tulpan.lead({ pack: season.packSize, min: season.minStems })}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ButtonLink href={href("/tulpan/sorta")}>{t.tulpan.calcCta}</ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface py-12 md:py-16">
        <div className="shell grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div className="self-start rounded-3xl bg-white p-6 sm:p-8">
            <h2 className="text-2xl">{t.tulpan.priceTitle(t.dayMonth(asOf))}</h2>
            <p className="mt-6 font-display text-3xl font-extrabold whitespace-nowrap sm:text-5xl">{tag("classic")}</p>
            <p className="text-sm text-muted">{dbl > 0 ? t.tulpan.perStemClassic : t.tulpan.perStem}</p>
            {dbl > 0 && (
              <>
                <p className="mt-4 font-display text-2xl font-extrabold whitespace-nowrap sm:text-3xl">{tenge(dbl)}</p>
                <p className="text-sm text-muted">{t.tulpan.perStemDouble}</p>
              </>
            )}
            <p className="mt-4 text-sm text-muted">{t.tulpan.priceNote(season.discount.pct, season.discount.minDays)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href={href("/tulpan/sorta")}>{t.tulpan.calcCta}</ButtonLink>
              <ButtonLink href={waLink(t.wa.tulips)} variant="secondary">
                <Icon name="whatsapp" /> {t.wa.button}
              </ButtonLink>
            </div>
          </div>

          <div className="min-w-0 rounded-3xl border border-line bg-white p-5 sm:p-8">
            <h2 className="text-xl">{t.tulpan.gridTitle}</h2>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-right text-sm tabular-nums">
                <caption className="mb-2 text-left font-semibold">{dbl > 0 ? t.tulpan.gridCaptionClassic : t.tulpan.gridCaption}</caption>
                <thead className="text-muted">
                  <tr>
                    <th scope="col" className="py-2 pl-2 text-left font-normal">{t.tulpan.gridOrder}</th>
                    <th scope="col" className="py-2 pr-2 font-normal whitespace-nowrap">{t.tulpan.gridPrice}</th>
                    {off > 0 && <th scope="col" className="py-2 pr-2 font-normal whitespace-nowrap">{t.tulpan.gridDiscount(off)}</th>}
                  </tr>
                </thead>
                <tbody>
                  {bands.map((b, i) => (
                    <tr key={b.minStems} className="border-t border-line">
                      <th scope="row" className="py-2 pl-2 text-left font-normal">{t.tulpan.gridRange(num(b.minStems), upTo(i))}</th>
                      <td className="py-2 pr-2">{b.pricePerStem}</td>
                      {off > 0 && <td className="py-2 pr-2 text-accent-dark">{discounted(b.pricePerStem, off)}</td>}
                    </tr>
                  ))}
                  {neg > 0 && (
                    <tr className="border-t border-line">
                      <th scope="row" className="py-2 pl-2 text-left font-normal">{t.tulpan.gridRange(num(neg), null)}</th>
                      <td colSpan={off > 0 ? 2 : 1} className="py-2 pr-2">{t.tulpan.gridNegotiable}</td>
                    </tr>
                  )}
                </tbody>
                {dbl > 0 && (
                  <tbody>
                    <tr>
                      <th scope="colgroup" colSpan={off > 0 ? 3 : 2} className="pt-6 pb-2 text-left font-semibold">{t.tulpan.gridDoubles}</th>
                    </tr>
                    <tr className="border-t border-line">
                      <th scope="row" className="py-2 pl-2 text-left font-normal">{t.tulpan.gridRange(num(season.minStems), null)}</th>
                      <td className="py-2 pr-2">{dbl}</td>
                      {off > 0 && <td className="py-2 pr-2 text-accent-dark">{discounted(dbl, off)}</td>}
                    </tr>
                  </tbody>
                )}
              </table>
            </div>
            {dbl > 0 && <p className="mt-4 text-sm text-muted">{t.tulpan.gridNote}</p>}
          </div>
        </div>
      </section>

      <section className="shell py-12 md:py-16">
        <SectionTitle title={t.tulpan.colorsTitle} lead={t.tulpan.colorsLead} />
        {/* swipe on phones and tablets; on a computer all colours at once, five a row: a mouse can't swipe (12.12.2026) */}
        <ul className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-3 lg:grid lg:grid-cols-5 lg:gap-y-8 lg:overflow-visible">
          {lines.map((s) => (
            <li key={s.productId} className="w-[62%] shrink-0 snap-start sm:w-[34%] lg:w-auto">
              <Link href={href(`/tulpan/sorta?color=${shadesOf(s).join(",") || s.color}&type=${s.type}`)} className="group flex h-full flex-col">
                {/* a variety's cover for every line: one bud on a blurred field, the same style everywhere (Nikita 15.12.2026);
                    the pack photo and the field shots beside the close-ups looked like different sites */}
                <Photo
                  label={t.product(s.color, s.type)}
                  src={groupPhoto((v) => v.color === s.color && v.type === s.type)}
                  ratio="4/5"
                  swatch={COLOR_HEX[s.color]}
                  sizes="(min-width: 1024px) 18vw, (min-width: 640px) 34vw, 62vw"
                />
                <span className="mt-3 block font-semibold group-hover:text-accent">{t.product(s.color, s.type)}</span>
                {/* in the computer's grid at the card's bottom: a two-line name doesn't push its row's labels out of line.
                    Not in the phone's strip: it stretches every card to the tallest one */}
                <span className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted lg:mt-auto lg:pt-1">
                  <StockBadge status={s.status} t={t.stock} /> {t.pricePerStem(tag(s.type))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="shell pb-12 md:pb-16">
        <SectionTitle title={t.tulpan.stepsTitle} />
        <OrderSteps />
      </section>

      <section className="shell pb-12 md:pb-16">
        <SectionTitle title={t.home.faqTitle} />
        <Faq />
      </section>
    </>
  );
}
