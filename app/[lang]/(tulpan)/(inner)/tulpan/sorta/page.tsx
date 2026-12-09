import { Suspense } from "react";
import { Catalog, ViewToggle, type CatalogItem } from "@/components/Catalog";
import { Faq } from "@/components/Faq";
import { Icon } from "@/components/icons";
import { OrderBar } from "@/components/Picks";
import { SectionTitle } from "@/components/ui";
import { VarietyCard, VarietyRow } from "@/components/VarietyCard";
import { VarietyInfo, VarietyPhotos } from "@/components/VarietyInfo";
import { CATALOG_PDF } from "@/content/site";
import { VARIETIES } from "@/content/varieties";
import { getDict, pageMeta } from "@/lib/dict";
import { isToken } from "@/lib/orders";
import { WithTerms } from "@/components/Terms";
import { limitOf } from "@/lib/order";
import { almatyDay, basePrice, priceOf } from "@/lib/pricing";
import { getSeason } from "@/lib/season";

export async function generateMetadata() {
  const { t } = await getDict();
  return pageMeta("/tulpan/sorta", t.meta.sorta.title, t.meta.sorta.description);
}

export default async function SortaPage({ searchParams }: PageProps<"/[lang]/tulpan/sorta">) {
  const { t } = await getDict();
  return (
    <div className="bg-surface pb-28">
      {/* a short head, so the varieties start on the first screen (09.12.2026): the title and the line under it, the PDF to the right */}
      <div className="shell flex items-end justify-between gap-x-6 gap-y-3 pt-4 sm:pt-6">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl">{t.sorta.h1}</h1>
          <p className="mt-1 text-[13px] text-muted sm:text-sm">
            <WithTerms>{(x) => t.sorta.lead(VARIETIES.length, x)}</WithTerms>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <a
            href={CATALOG_PDF}
            download="Guldala Catalog 2027.pdf"
            title={t.nav.catalogPdf}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-mint px-3 text-sm font-semibold text-accent-dark hover:bg-line"
          >
            {/* on a phone the icon only: the full label is in the phone menu */}
            <Icon name="download" className="size-5" /> <span className="max-sm:sr-only">{t.nav.catalogPdf}</span>
          </a>
          <Suspense fallback={null}>
            <ViewToggle t={t.sorta.ui} className="max-lg:hidden" />
          </Suspense>
        </div>
      </div>
      {/* the filter bar sticks only while the varieties are on screen, not over the questions under them */}
      <div>
        <Suspense fallback={<p className="shell py-20 text-muted">{t.sorta.loading}</p>}>
          <Varieties searchParams={searchParams} />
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
async function Varieties({ searchParams }: { searchParams: PageProps<"/[lang]/tulpan/sorta">["searchParams"] }) {
  const { t, href } = await getDict();
  const sp = await searchParams;
  const token = typeof sp.c === "string" && isToken(sp.c) ? sp.c : undefined;
  const { season, asOf, priceGrid, stock } = await getSeason();
  const price = basePrice(priceGrid, almatyDay(new Date(asOf)));
  const items: CatalogItem[] = VARIETIES.map((v) => {
    const line = stock.find((s) => s.color === v.color && s.type === v.type);
    const p = { v, status: line?.status ?? "none", max: line?.maxPacks ?? 0, limit: limitOf(line, season.packSize) };
    const [shade] = v.shades;
    const twoTone = v.shades.length > 1;
    return {
      slug: v.slug,
      name: v.name,
      text: `${v.name} ${t.colors[shade]} ${t.types[v.type]} ${twoTone ? t.sorta.ui.twoTone : ""}`.toLowerCase(),
      color: shade,
      type: v.type,
      inStock: p.status !== "none",
      twoTone,
      card: <VarietyCard {...p} />,
      row: <VarietyRow {...p} />,
      detail: (
        <>
          <VarietyPhotos v={v} ratio="1/1" sizes="(min-width: 640px) 512px, 100vw" />
          <h2 className="mt-5 text-2xl">{v.name}</h2>
          <VarietyInfo {...p} price={priceOf(v.type, price, season.doublePrice)} />
        </>
      ),
    };
  });
  const n = Array.from({ length: items.length + 1 }, (_, i) => i);
  const bar = { data: { season, asOf, priceGrid, stock }, href: href("/tulpan/zakaz"), token, t: t.calc.bar };
  return (
    <>
      <Catalog
        order={<OrderBar {...bar} inline />}
        items={items}
        counts={n.map(t.sorta.count)}
        shows={n.map(t.sorta.show)}
        t={t.sorta.ui}
        colors={t.colors}
        types={t.types}
      />
      <OrderBar {...bar} className="xl:hidden" />
    </>
  );
}
