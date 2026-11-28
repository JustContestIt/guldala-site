import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import rows from "@/assets/greenhouse-rows.jpg";
import greenhouse from "@/assets/greenhouse-wide.jpg";
import { Faq } from "@/components/Faq";
import { GreenhouseMap } from "@/components/GreenhouseMap";
import { Icon, type IconName } from "@/components/icons";
import { OrderSteps } from "@/components/OrderSteps";
import { Photo } from "@/components/Photo";
import { WithTerms } from "@/components/Terms";
import { ButtonLink, SectionTitle } from "@/components/ui";
import { SHADE_HEX, SHADES } from "@/content/colors";
import { CONTACTS, instagramUrl, waLink } from "@/content/site";
import { groupPhoto } from "@/content/variety-photos";
import { VARIETIES } from "@/content/varieties";
import { getDict, pageMeta } from "@/lib/dict";
import { tenge } from "@/lib/format";
import { almatyDay, basePrice } from "@/lib/pricing";
import { cachedSeason } from "@/lib/season";

const WHY_ICONS: IconName[] = ["leaf", "pin", "tag", "box", "card", "calendar"];
const CRAFT_ICONS: IconName[] = ["drop", "box"];
// «Стандарт качества»: the stem range of the season's varieties ("40–45" → 40, 45); stemValue is just «N см»
const heights = VARIETIES.flatMap((v) => v.height?.split("–").map(Number) ?? []);
const chip = "rounded-full border border-line px-4 py-2 text-sm";

export async function generateMetadata() {
  const { t } = await getDict();
  return pageMeta("/", t.meta.site, t.meta.siteDesc);
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeBody />
    </Suspense>
  );
}

// The CRM's numbers on the page that sells: without the CRM the page still stands, only they are left out
async function seasonOrNull() {
  await connection(); // never at build time, like getSeason()
  try {
    return await cachedSeason();
  } catch {
    return null;
  }
}

async function HomeBody() {
  const { t, href } = await getDict();
  const ext = { target: "_blank", rel: "noopener noreferrer", className: "flex min-h-11 items-center gap-2 hover:text-accent" };

  return (
    <>
      <section className="relative">
        {/* on a phone the card covers the lower half, so the photo is zoomed 1.5× towards the tulip rows: drawn ~4.5 screens wide */}
        <Photo
          label={t.photos.homeHero}
          src={greenhouse}
          priority
          sizes="(max-width: 639px) 450vw, 100vw"
          className="h-[88svh] min-h-[600px] max-h-[800px] rounded-none [&_img]:object-[30%_50%] max-sm:[&_img]:origin-[30%_100%] max-sm:[&_img]:scale-150"
        />
        <div className="absolute inset-x-0 bottom-0">
          <div className="shell pb-6 sm:pb-12">
            <div className="max-w-xl rounded-3xl bg-white p-6 shadow-sm sm:p-8">
              <p className="text-sm font-semibold text-accent">{t.home.eyebrow}</p>
              <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">{t.home.h1}</h1>
              <p className="mt-3 text-muted">
                <WithTerms>{(x) => t.home.lead(VARIETIES.length, x)}</WithTerms>
              </p>
              <Suspense fallback={null}>
                <TodayPrice />
              </Suspense>
              {/* «Цены» first and dark, «Выбрать сорта» exactly as wide: two equal columns (Artyom 27.11.2026). One row on a
                  phone too: a second row made the card cover more of the photo, so on a phone the buttons are narrower, under
                  390 px the text a pixel smaller, under 440 px WhatsApp the icon only */}
              <div className="mt-5 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2 sm:gap-3">
                <ButtonLink href={href("/tulpan")} className="whitespace-nowrap max-sm:px-2 max-[389px]:text-[13px]">
                  {t.home.ctaPricesShort}
                </ButtonLink>
                <ButtonLink href={href("/tulpan/sorta")} variant="soft" className="whitespace-nowrap max-sm:px-2 max-[389px]:text-[13px]">
                  {t.home.ctaSorts}
                </ButtonLink>
                <ButtonLink href={waLink(t.wa.tulips)} variant="soft" className="max-sm:px-2.5">
                  <Icon name="whatsapp" /> <span className="max-[439px]:sr-only">{t.wa.short}</span>
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* the season's colors right after the hero, then why us (Artyom 27.11.2026) */}
      <section className="bg-surface py-12 md:py-16">
        <div className="shell">
          <SectionTitle title={t.home.colorsTitle} lead={t.home.colorsLead} />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {SHADES.map((c) => (
              <li key={c}>
                <Link href={href(`/tulpan/sorta?color=${c}`)} className="group block">
                  <Photo
                    label={t.photos.colorCloseup(t.colors[c])}
                    src={groupPhoto((v) => v.shades[0] === c)}
                    ratio="1/1"
                    swatch={SHADE_HEX[c]}
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                  />
                  <span className="mt-2 block font-semibold group-hover:text-accent">{t.colors[c]}</span>
                </Link>
              </li>
            ))}
            <li>
              <Link href={href("/tulpan/sorta?type=double")} className="group block">
                <Photo
                  label={t.photos.doublesCloseup}
                  src={groupPhoto((v) => v.type === "double")}
                  ratio="1/1"
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                />
                <span className="mt-2 block font-semibold group-hover:text-accent">{t.home.doubles}</span>
              </Link>
            </li>
          </ul>
        </div>
      </section>

      <section className="shell py-12 md:py-16">
        <SectionTitle title={t.home.whyTitle} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <WithTerms>
            {(x) =>
              t.home.why(x).map((w, i) => (
            <li key={w.title} className="flex gap-4 rounded-2xl border border-line p-5 sm:block">
              <Icon name={WHY_ICONS[i]} className="size-7 text-accent" />
              <div>
                <h3 className="text-lg sm:mt-3">{w.title}</h3>
                <p className="mt-1 text-sm text-muted">{w.text}</p>
              </div>
            </li>
              ))
            }
          </WithTerms>
        </ul>
      </section>

      {/* hydroponics and the five-layer boxes (review 28.11.2026) */}
      <section className="bg-surface py-12 md:py-16">
        <div className="shell">
          <SectionTitle title={t.home.craftTitle} />
          <div className="grid gap-4 md:grid-cols-2">
            {t.home.craft.map((c, i) => (
              <div key={c.title} className="rounded-2xl bg-white p-6">
                <Icon name={CRAFT_ICONS[i]} className="size-7 text-accent" />
                <h3 className="mt-3 text-lg">{c.title}</h3>
                <p className="mt-1 text-sm text-muted">{c.text}</p>
                <ul className="mt-4 grid gap-2 text-sm">
                  {c.points.map((x) => (
                    <li key={x} className="flex gap-2">
                      <Icon name="check" className="mt-0.5 size-4 shrink-0 text-accent" /> {x}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="shell py-12 md:py-16">
        <SectionTitle title={t.home.howTitle} lead={t.home.howLead} />
        <OrderSteps />
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href={href("/tulpan/sorta")}>{t.home.ctaSorts}</ButtonLink>
          <ButtonLink href={href("/tulpan")} variant="secondary">
            {t.home.ctaPrices}
          </ButtonLink>
        </div>
      </section>

      <section className="shell pb-12 md:pb-16">
        <SectionTitle title={t.home.conditionsTitle} />
        <ul className="flex flex-wrap gap-2">
          <WithTerms>
            {(x) =>
              t.conditions(x).map((c) => (
                <li key={c} className={chip}>
                  {c}
                </li>
              ))
            }
          </WithTerms>
        </ul>
      </section>

      <section className="bg-surface py-12 md:py-16">
        <div className="shell">
          <SectionTitle title={t.home.whereTitle} lead={t.home.whereLead} />
          <Photo label={t.photos.greenhouse} src={rows} ratio="3/2" className="sm:aspect-[2/1]! [&_img]:object-[50%_60%]" />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-6">
              <h3 className="text-lg">{t.home.qualityTitle}</h3>
              <dl className="mt-3 grid gap-2 text-sm">
                {(
                  [
                    [t.home.stem, t.home.stemValue(`${Math.min(...heights)}–${Math.max(...heights)}`)],
                    [t.home.glass, t.variety.stemValue("8–10")], // Strong Love's flower (Nikita, 26.10.2026)
                    [t.home.bulb, t.home.bulbValue],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-line pb-2 last:border-0">
                    <dt className="text-muted">{k}</dt>
                    <dd className="text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-2xl bg-white p-6">
              <h3 className="text-lg">{t.home.payTitle}</h3>
              <p className="mt-3 text-sm text-muted">{t.home.payText}</p>
              <p className="mt-3 text-sm">
                {t.requisites}
              </p>
              <p className="mt-1 text-sm">{t.contacts.address}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-12 md:py-16">
        <SectionTitle title={t.home.faqTitle} />
        <Faq />
      </section>

      <section className="border-t border-line">
        <div className="shell grid gap-8 py-12 md:grid-cols-[1fr_1.4fr] md:py-16">
          <div>
            <h2 className="text-2xl sm:text-3xl">{t.home.contactTitle}</h2>
            <p className="mt-2 text-muted">{t.home.contactText(CONTACTS.phone.replace(/ /g, "\u00a0"))}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href={waLink(t.wa.tulips)}>
                <Icon name="whatsapp" /> {t.wa.button}
              </ButtonLink>
            </div>
            <ul className="mt-4 grid gap-1 text-sm">
              <li>
                <a href={instagramUrl(CONTACTS.instagramTulpan)} {...ext}>
                  <Icon name="instagram" className="size-4 text-accent" /> @{CONTACTS.instagramTulpan}
                </a>
              </li>
              <li className="text-muted">{t.footer.pickup(t.contacts.hours)}</li>
            </ul>
          </div>
          <GreenhouseMap />
        </div>
      </section>
    </>
  );
}

async function TodayPrice() {
  const { t } = await getDict();
  const s = await seasonOrNull();
  const price = s && basePrice(s.priceGrid, almatyDay(new Date(s.asOf)));
  if (!price) return null;
  return (
    <p className="mt-4 rounded-xl bg-mint px-4 py-3 text-sm">
      <b className="block font-display text-lg text-accent-dark">{t.home.priceToday(tenge(price))}</b>
      <span className="mt-1 block">{t.home.priceHint}</span>
    </p>
  );
}
