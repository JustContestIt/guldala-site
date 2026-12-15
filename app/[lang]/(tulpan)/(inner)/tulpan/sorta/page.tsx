import { Suspense, type ReactNode } from "react";
import { BackButton } from "@/components/BackButton";
import { Catalog, type CatalogItem } from "@/components/Catalog";
import { Faq } from "@/components/Faq";
import { Icon } from "@/components/icons";
import { OrderBar } from "@/components/Picks";
import { SectionTitle, VarietyNo } from "@/components/ui";
import { VarietyCard, VarietyRow } from "@/components/VarietyCard";
import { VarietyInfo, VarietyPhotos } from "@/components/VarietyInfo";
import { CATALOG_PDF } from "@/content/site";
import { groupOf, lineOf, varietyNo, withStock } from "@/content/varieties";
import { photosOf } from "@/content/variety-photos";
import { getDict, pageMeta } from "@/lib/dict";
import { isToken } from "@/lib/orders";
import { WithTerms } from "@/components/Terms";
import { limitOf } from "@/lib/order";
import { almatyDay, tagPrice } from "@/lib/pricing";
import { getSeason } from "@/lib/season";

export async function generateMetadata() {
  const { t } = await getDict();
  return pageMeta("/tulpan/sorta", t.meta.sorta.title, t.meta.sorta.description);
}

export default async function SortaPage({ searchParams }: PageProps<"/[lang]/tulpan/sorta">) {
  const { t, href } = await getDict();
  // a short head, so the varieties start on the first screen (09.12.2026): the title and one line under it. Where it tops
  // the side column but the page has no margins yet (lg..xl) it stands beside «Назад», which floats at that corner
  const head = (
    <div className="min-w-0 flex-1 lg:max-xl:pl-14">
      <BackButton href={href("/")} label={t.nav.back} />
      <h1 className="text-xl leading-tight">{t.sorta.h1}</h1>
      <p className="text-xs text-balance text-muted">
        <WithTerms>{(x) => t.sorta.lead(x)}</WithTerms>
      </p>
    </div>
  );
  const pdf = (
    <a
      href={CATALOG_PDF}
      download="Guldala Catalog 2027.pdf"
      title={t.nav.catalogPdf}
      className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-mint px-3 text-sm font-semibold text-accent-dark hover:bg-line"
    >
      {/* the icon only where the row is short: the full label is in the phone menu and the footer */}
      <Icon name="download" className="size-5" /> <span className="max-xl:sr-only">{t.nav.catalogPdf}</span>
    </a>
  );
  return (
    <div className="bg-surface pb-28">
      {/* the filter bar sticks only while the varieties are on screen, not over the questions under them */}
      <div>
        <Suspense
          fallback={
            <div className="shell pt-16 lg:pt-2.5 xl:pt-5">
              {head}
              <p className="py-20 text-muted">{t.sorta.loading}</p>
            </div>
          }
        >
          <Varieties searchParams={searchParams} head={head} pdf={pdf} />
        </Suspense>
      </div>
      <section className="shell pt-12 md:pt-16">
        <SectionTitle title={t.home.faqTitle} />
        <Faq />
      </section>
    </div>
  );
}

// Every variety is rendered here as a card, a list row and a window; the browser filters them without asking the server
async function Varieties({ searchParams, ...slots }: { searchParams: PageProps<"/[lang]/tulpan/sorta">["searchParams"]; head: ReactNode; pdf: ReactNode }) {
  const { t, href } = await getDict();
  const sp = await searchParams;
  const token = typeof sp.c === "string" && isToken(sp.c) ? sp.c : undefined;
  const { season, asOf, priceGrid, stock } = await getSeason();
  const day = almatyDay(new Date(asOf));
  const all = withStock(stock); // with the varieties the seller added on the CRM's Склад
  const items: CatalogItem[] = all.map((v) => {
    const line = lineOf(v, stock);
    const p = { v, status: line?.status ?? "none", max: line?.maxPacks ?? 0, limit: limitOf(line, season.packSize), pack: season.packSize, group: groupOf(v, all, stock), below: season.stockManyAbove };
    const photos = photosOf(v.slug);
    const [shade] = v.shades;
    const twoTone = v.shades.length > 1;
    return {
      slug: v.slug,
      name: v.name,
      // «09» finds Strong Love: clients may write the number from the PDF (Nikita 15.12.2026)
      text: `${v.no ? varietyNo(v.no) : ""} ${v.name} ${t.colors[shade]} ${t.types[v.type]} ${twoTone ? t.sorta.ui.twoTone : ""}`.toLowerCase(),
      color: shade,
      type: v.type,
      inStock: p.status !== "none",
      twoTone,
      card: <VarietyCard {...p} photos={photos} />,
      row: <VarietyRow {...p} photos={photos} />,
      detail: (
        <>
          <VarietyPhotos v={v} photos={photos} ratio="1/1" sizes="(min-width: 640px) 512px, 100vw" />
          <h2 className="mt-5 text-2xl">
            <VarietyNo n={v.no} />
            {v.name}
          </h2>
          <VarietyInfo {...p} {...tagPrice(priceGrid, day, v.type, season.doublePrice)} />
        </>
      ),
    };
  });
  const n = Array.from({ length: items.length + 1 }, (_, i) => i);
  const bar = { data: { season, asOf, priceGrid, stock }, href: href("/tulpan/zakaz"), token, t: t.calc.bar };
  return (
    <>
      <Catalog
        {...slots}
        order={<OrderBar {...bar} inline className="hidden lg:[@media(min-height:41rem)]:grid" />}
        items={items}
        counts={n.map(t.sorta.count)}
        shows={n.map(t.sorta.show)}
        t={t.sorta.ui}
        colors={t.colors}
        types={t.types}
      />
      {/* on a wide and tall enough screen the order is the card above the filters */}
      <OrderBar {...bar} className="lg:[@media(min-height:41rem)]:hidden" />
    </>
  );
}
