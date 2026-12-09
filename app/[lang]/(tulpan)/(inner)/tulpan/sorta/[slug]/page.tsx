import type { Metadata } from "next";
import { BackButton } from "@/components/BackButton";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderBar } from "@/components/Picks";
import { VarietyCard } from "@/components/VarietyCard";
import { VarietyInfo, VarietyPhotos } from "@/components/VarietyInfo";
import { VARIETIES, type Variety } from "@/content/varieties";
import { getDict, pageMeta } from "@/lib/dict";
import { limitOf } from "@/lib/order";
import { almatyDay, basePrice, priceOf } from "@/lib/pricing";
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
  const v = VARIETIES.find((x) => x.slug === slug);
  if (!v) notFound();
  return (
    <Suspense fallback={null}>
      <VarietyBody v={v} />
    </Suspense>
  );
}

async function VarietyBody({ v }: { v: Variety }) {
  const { t, href } = await getDict();
  const { season, asOf, priceGrid, stock } = await getSeason();
  const price = basePrice(priceGrid, almatyDay(new Date(asOf)));
  const line = (x: Variety) => stock.find((s) => s.color === x.color && s.type === x.type);
  const statusOf = (x: Variety) => line(x)?.status ?? "none";
  const similar = VARIETIES.filter((x) => x.slug !== v.slug && x.color === v.color)
    .concat(VARIETIES.filter((x) => x.slug !== v.slug && x.color !== v.color && x.type === v.type))
    .slice(0, 4);

  return (
    <div className="shell pt-4 pb-28 sm:pt-6">
      <div className="flex items-center gap-3">
        <BackButton href={href("/tulpan/sorta")} label={t.nav.back} />
        <nav aria-label={t.nav.crumbs} className="text-sm text-muted">
          <Link href={href("/tulpan/sorta")} className="hover:text-accent">{t.variety.crumbs}</Link>
          {" / "}
          <Link href={href(`/tulpan/sorta?color=${v.shades[0]}`)} className="hover:text-accent">{t.colors[v.shades[0]]}</Link>
        </nav>
      </div>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="self-start">
          <VarietyPhotos v={v} priority ratio="4/5" sizes="(min-width: 1024px) 55vw, 100vw" className="max-sm:aspect-[4/3]!" />
        </div>

        <div className="self-start lg:sticky lg:top-24">
          <h1 className="text-3xl sm:text-4xl">{v.name}</h1>
          <VarietyInfo v={v} status={statusOf(v)} max={line(v)?.maxPacks ?? 0} limit={limitOf(line(v), season.packSize)} price={priceOf(v.type, price, season.doublePrice)} />
        </div>
      </div>

      {similar.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl">{t.variety.similar}</h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {similar.map((x) => (
              <li key={x.slug}>
                <VarietyCard v={x} status={statusOf(x)} max={line(x)?.maxPacks ?? 0} limit={limitOf(line(x), season.packSize)} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <OrderBar data={{ season, asOf, priceGrid, stock }} href={href("/tulpan/zakaz")} t={t.calc.bar} />
    </div>
  );
}
