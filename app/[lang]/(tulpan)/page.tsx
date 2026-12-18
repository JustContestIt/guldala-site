import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import rows from "@/assets/greenhouse-rows.jpg";
import greenhousePhone from "@/assets/greenhouse-phone.jpg";
import greenhouse from "@/assets/greenhouse-wide.jpg";
import { Faq } from "@/components/Faq";
import { GreenhouseMap } from "@/components/GreenhouseMap";
import { JsonLd } from "@/components/JsonLd";
import { Icon, type IconName } from "@/components/icons";
import { OrderSteps } from "@/components/OrderSteps";
import { Photo } from "@/components/Photo";
import { WithTerms } from "@/components/Terms";
import { ButtonLink, SectionTitle } from "@/components/ui";
import { SHADE_HEX, SHADES } from "@/content/colors";
import { CONTACTS, GEO, instagramUrl, MAP, SITE_URL, waLink } from "@/content/site";
import { groupPhoto } from "@/content/variety-photos";
import { getDict, pageMeta } from "@/lib/dict";
import { tenge } from "@/lib/format";
import { almatyDay, bandsOn } from "@/lib/pricing";
import { cachedSeason } from "@/lib/season";

const WHY_ICONS: IconName[] = ["leaf", "pin", "tag", "bag", "card", "calendar"];
const CRAFT_ICONS: IconName[] = ["drop", "box"];
const POINT_ICONS: IconName[] = ["trend", "box", "truck"];
const chip = "rounded-full border border-line px-4 py-2 text-sm";

export async function generateMetadata() {
  const { t } = await getDict();
  // t.meta.site already ends with the name: without `absolute` the layout's template added « · Guldala» once more
  return { ...(await pageMeta("/", t.meta.site, t.meta.siteDesc)), title: { absolute: t.meta.site } };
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
      <JsonLd
        data={{
          "@type": "WholesaleStore",
          name: "Guldala",
          description: t.meta.siteDesc,
          url: SITE_URL,
          image: SITE_URL + greenhouse.src,
          telephone: CONTACTS.phone,
          address: { "@type": "PostalAddress", streetAddress: "ул. Мамыр, 1", addressLocality: "с. Бесагаш", addressRegion: "Алматинская область", addressCountry: "KZ" },
          geo: { "@type": "GeoCoordinates", ...GEO },
          hasMap: MAP.gis,
          sameAs: [instagramUrl(CONTACTS.instagramTulpan)],
        }}
      />
      <section className="relative">
        {/* on a phone the card covers most of it, so the phone gets the tulip rows only: the square that the whole photo zoomed
            1.5× from its bottom showed there before (14.12.2026: a phone loaded all 355 KB for ~15 % of the picture). Drawn
            with cover at 30 % across it shows the same as before for any phone up to a square screen */}
        <Photo
          label={t.photos.homeHero}
          src={greenhouse}
          phone={{ src: greenhousePhone, sizes: "200vw" }}
          priority
          sizes="100vw"
          position={[30, 50]}
          className="absolute! inset-0 rounded-none"
        />
        {/* the section is the first screen under the header, the card stands at its bottom and fits whole (09.12.2026: on a
            1366×657 laptop and a small phone it was cut off). Lighter since the same day (Nikita: too much text on a phone, air
            at the right on a computer): no line above the title, a shorter lead, the volume rule one of three plain points,
            which on a computer stand beside the prices, so the card is as wide as its title and no wider.
            From lg the section is only as tall as the card (Nikita 09.12.2026 evening: on a big screen the stretch of roof
            between the header and the card was an empty gap), so the season's colors start on the first screen */}
        {/* on a phone the card stands high, a strip of tulips above it, not most of a screen of roof (call 14.12.2026, photo 12) */}
        <div className="shell relative flex items-end pt-28 pb-3 sm:min-h-[calc(100svh-4rem)] sm:py-10 lg:min-h-0">
          <div className="w-full max-w-xl rounded-3xl bg-white p-4 shadow-sm sm:p-8 lg:max-w-[46rem] lg:[@media(min-height:50rem)]:[zoom:1.15] lg:[@media(min-height:62rem)]:[zoom:1.3] lg:[@media(min-height:75rem)]:[zoom:1.45]">
            <h1 className="text-[1.75rem] leading-tight sm:text-5xl lg:text-[2.625rem]">{t.home.h1}</h1>
            <p className="mt-2 text-sm text-muted sm:mt-3 sm:text-base">{t.home.lead}</p>
            {/* beside the prices while each point fits there in one line; else (Kazakh: longer words) under them, the prices full width */}
            <div className="mt-3 grid gap-3 sm:mt-5 sm:gap-4 lg:flex lg:flex-wrap lg:items-center lg:gap-x-6">
              <Suspense fallback={null}>
                <PriceBox />
              </Suspense>
              <ul className="grid gap-1.5 text-[13px] sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-2 sm:text-sm lg:grid lg:flex-auto lg:gap-2">
                <WithTerms>
                  {(x) =>
                    t.home.points(x).map((p, i) => (
                      <li key={p} className="flex items-center gap-2">
                        <Icon name={POINT_ICONS[i]} className="size-4.5 text-accent" />
                        {p}
                      </li>
                    ))
                  }
                </WithTerms>
              </ul>
            </div>
            {/* «Цены» first and dark, «Выбрать сорта» exactly as wide: two equal columns (Artyom 27.11.2026). One row on a
                phone too: a second row made the card cover more of the photo, so on a phone the buttons are narrower, under
                390 px the text a pixel smaller, under 440 px WhatsApp the icon only */}
            <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] gap-2 sm:mt-5 sm:gap-3">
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
          <Photo label={t.photos.greenhouse} src={rows} ratio="3/2" position={[50, 60]} className="sm:aspect-[2/1]!" />
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-6">
              <h3 className="text-lg">{t.home.qualityTitle}</h3>
              <dl className="mt-3 grid gap-2 text-sm">
                {(
                  [
                    [t.home.glass, t.home.glassValue],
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
              <p className="mt-3 text-sm">{t.contacts.address}</p>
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
              {/* the site's address here too, as in the footer (Nikita's father, 10.12.2026) */}
              <li>
                <Link href={href("/")} className={ext.className}>
                  <Icon name="globe" className="size-4 text-accent" /> {new URL(SITE_URL).host}
                </Link>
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

// «Цена за тюльпан от …»: the cheapest band of today's grid, the biggest order's; next to it the season's minimum, which
// lives only here. The volume rule is one of the points beside the box (09.12.2026)
async function PriceBox() {
  const { t } = await getDict();
  const s = await seasonOrNull();
  const prices = s ? bandsOn(s.priceGrid, almatyDay(new Date(s.asOf))).map((b) => b.pricePerStem) : [];
  if (!s || !prices.length) return null;
  // a narrow phone cell may wrap «320 ₸ бастап» (Kazakh) rather than run out of the box
  const big = "mt-auto block font-display text-2xl leading-tight font-extrabold text-accent-dark max-sm:text-[1.375rem] sm:pt-1 sm:text-3xl sm:whitespace-nowrap";
  const cell = "flex flex-col px-3 py-2 text-xs sm:px-4 sm:py-4 sm:text-sm";
  return (
    <div className="grid grid-cols-2 rounded-2xl bg-mint lg:flex-[999_1_auto]">
      <p className={cell}>
        {t.home.priceFrom}
        <b className={big}>{t.home.priceFromValue(tenge(Math.min(...prices)))}</b>
      </p>
      <p className={`${cell} border-l border-accent/15`}>
        {t.home.minTitle}
        <b className={big}>{t.home.minValue(s.season.minStems)}</b>
      </p>
    </div>
  );
}
