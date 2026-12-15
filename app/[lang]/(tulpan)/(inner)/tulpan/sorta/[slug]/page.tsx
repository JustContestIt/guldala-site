import type { Metadata } from "next";
import { BackButton } from "@/components/BackButton";
import { JsonLd } from "@/components/JsonLd";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderBar } from "@/components/Picks";
import { VarietyNo } from "@/components/ui";
import { VarietyCard } from "@/components/VarietyCard";
import { VarietyInfo, VarietyPhotos } from "@/components/VarietyInfo";
import { groupOf, lineOf, VARIETIES, withStock, type Variety } from "@/content/varieties";
import { SITE_URL } from "@/content/site";
import { photosOf } from "@/content/variety-photos";
import { getDict, pageMeta } from "@/lib/dict";
import { limitOf } from "@/lib/order";
import { almatyDay, tagPrice } from "@/lib/pricing";
import { getSeason } from "@/lib/season";

export function generateStaticParams() {
  return VARIETIES.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/tulpan/sorta/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const v = VARIETIES.find((x) => x.slug === slug);
  if (!v) return {};
  const { lang, t } = await getDict();
  return pageMeta(`/tulpan/sorta/${slug}`, t.meta.variety(v.name, t.product(v.color, v.type)), v.description[lang]);
}

export default async function VarietyPage({ params }: PageProps<"/[lang]/tulpan/sorta/[slug]">) {
  const { slug } = await params;
  return (
    <Suspense fallback={null}>
      <VarietyBody slug={slug} />
    </Suspense>
  );
}

// The variety is looked up with the season at hand: a slug not in content/varieties.ts may be one the seller added on
// the CRM's Склад (Nikita 10.12.2026)
async function VarietyBody({ slug }: { slug: string }) {
  const { lang, t, href } = await getDict();
  const { season, asOf, priceGrid, stock } = await getSeason();
  const all = withStock(stock);
  const v = all.find((x) => x.slug === slug);
  if (!v) notFound();
  const line = (x: Variety) => lineOf(x, stock);
  const statusOf = (x: Variety) => line(x)?.status ?? "none";
  const similar = all
    .filter((x) => x.slug !== v.slug && x.color === v.color)
    .concat(all.filter((x) => x.slug !== v.slug && x.color !== v.color && x.type === v.type))
    .slice(0, 4);
  // for search engines: the price per flower the order starts from («от» when a bigger order pays less) and the stock
  const tag = tagPrice(priceGrid, almatyDay(new Date(asOf)), v.type, season.doublePrice);
  const offer = { priceCurrency: "KZT", url: SITE_URL + href(`/tulpan/sorta/${v.slug}`), availability: `https://schema.org/${{ many: "InStock", few: "LimitedAvailability", none: "OutOfStock" }[statusOf(v)]}` };

  return (
    <div className="shell pt-2 pb-28 xl:pt-6">
      <JsonLd
        data={{
          "@type": "Product",
          name: `${v.name}, ${t.product(v.color, v.type).toLowerCase()}`,
          description: v.description[lang],
          image: photosOf(v.slug).map((p) => SITE_URL + p.src),
          ...(tag.price > 0 && { offers: tag.from ? { "@type": "AggregateOffer", lowPrice: tag.price, ...offer } : { "@type": "Offer", price: tag.price, ...offer } }),
        }}
      />
      {/* up to xl the crumbs stand beside «Назад», which floats at the page's corner */}
      <div className="flex min-h-11 items-center max-xl:pl-14">
        <BackButton href={href("/tulpan/sorta")} label={t.nav.back} />
        <nav aria-label={t.nav.crumbs} className="text-sm text-muted">
          <Link href={href("/tulpan/sorta")} className="hover:text-accent">{t.variety.crumbs}</Link>
          {" / "}
          <Link href={href(`/tulpan/sorta?color=${v.shades[0]}`)} className="hover:text-accent">{t.colors[v.shades[0]]}</Link>
        </nav>
      </div>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="self-start">
          {/* square on a phone too: 4:3 cut the top and bottom off the close-up covers (Nikita 15.12.2026) */}
          <VarietyPhotos v={v} photos={photosOf(v.slug)} priority ratio="1/1" sizes="(min-width: 1024px) 55vw, 100vw" />
        </div>

        <div className="self-start lg:sticky lg:top-24">
          <h1 className="text-3xl sm:text-4xl">
            <VarietyNo n={v.no} />
            {v.name}
          </h1>
          <VarietyInfo v={v} status={statusOf(v)} max={line(v)?.maxPacks ?? 0} limit={limitOf(line(v), season.packSize)} pack={season.packSize} group={groupOf(v, all, stock)} {...tagPrice(priceGrid, almatyDay(new Date(asOf)), v.type, season.doublePrice)} />
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl">{t.variety.similar}</h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {similar.map((x) => (
              <li key={x.slug}>
                <VarietyCard v={x} status={statusOf(x)} max={line(x)?.maxPacks ?? 0} limit={limitOf(line(x), season.packSize)} pack={season.packSize} group={groupOf(x, all, stock)} photos={photosOf(x.slug)} below={season.stockManyAbove} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <OrderBar data={{ season, asOf, priceGrid, stock }} href={href("/tulpan/zakaz")} t={t.calc.bar} />
    </div>
  );
}
