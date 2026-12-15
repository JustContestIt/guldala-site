import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackButton } from "@/components/BackButton";
import { Icon } from "@/components/icons";
import { GreenhouseMap } from "@/components/GreenhouseMap";
import { ClearPicks } from "@/components/Picks";
import { ShareButton } from "@/components/ShareButton";
import { ButtonLink, VarietyNo } from "@/components/ui";
import { waLink } from "@/content/site";
import { getDict } from "@/lib/dict";
import { tenge, time } from "@/lib/format";
import { getOrder, type OrderStatus } from "@/lib/orders";
import { cachedSeason } from "@/lib/season";
import { payByCard } from "./actions";
import { Refresh } from "./Refresh";
import { SentNotice } from "./SentNotice";

export async function generateMetadata({ params }: PageProps<"/[lang]/o/[token]">): Promise<Metadata> {
  const { token } = await params;
  const order = await getOrder(token);
  const { t } = await getDict();
  return { title: order ? t.meta.order(order.orderNumber) : t.meta.notFound, robots: { index: false } };
}

// The order lives in the CRM and changes there: read on every visit, never at build time
export default function OrderPage({ params, searchParams }: PageProps<"/[lang]/o/[token]">) {
  return (
    <div className="shell max-w-3xl pt-16 pb-10 md:pb-14 xl:pt-14">
      <Suspense fallback={<div className="h-96 rounded-3xl bg-surface" />}>
        <Order params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

// ?new=1: the site has just sent this order — empty the basket and say how payment works
async function Order({ params, searchParams }: Pick<PageProps<"/[lang]/o/[token]">, "params" | "searchParams">) {
  const { token } = await params;
  const sp = await searchParams;
  const isNew = sp.new === "1";
  const order = await getOrder(token);
  if (!order) notFound();
  const { t, lang, href } = await getDict();
  // «вторая часть оплаты — до 15 февраля» (call 14.12.2026): the day is the season's; no CRM answer, the line says «при получении»
  const crm = await cachedSeason().catch(() => null);
  const due = crm?.season.balanceDue?.split("-").reverse().join(".") ?? null;
  // a product is one variety since 12.12.2026: the line says «09 Strong Love», as the PDF catalog and the warehouse do
  const variety = (productId: string) => {
    const s = crm?.stock.find((x) => x.productId === productId);
    return s?.varieties?.length === 1 ? s : undefined;
  };
  const status = t.statuses[order.status];
  // the manager issued the Kaspi invoice (10.12.2026) and it waits for their «Оплачено»; a card payment waits for the bank's callback
  const awaiting = order.status === "confirmed" && !!order.invoice;
  const card = order.invoice?.provider === "online";
  const daysLeft = order.holdUntil ? Math.max(0, Math.ceil((Date.parse(order.holdUntil) - Date.parse(order.asOf)) / 86_400_000)) : 0;
  const when = (iso: string) => `${t.dayMonth(iso)}, ${time(iso)}`;
  // an event is a step the site names, or an order status the CRM moved to
  const eventLabel = (type: string) => t.order.events[type as keyof typeof t.order.events] ?? t.statuses[type as OrderStatus]?.title ?? type;
  const box = "rounded-2xl border border-line p-5";

  return (
    <>
      <section className="rounded-3xl bg-surface p-6 sm:p-8">
        <BackButton href={href("/")} label={t.nav.back} />
        <p className="text-sm text-muted">{t.meta.order(order.orderNumber)}</p>
        {awaiting ? (
          <>
            <Refresh seconds={10} />
            <h1 className="mt-1 flex items-start gap-3 text-3xl sm:text-4xl">
              <span aria-hidden="true" className="mt-3 size-3 shrink-0 animate-pulse rounded-full bg-accent sm:mt-4" />
              {card ? t.order.cardTitle : t.order.awaitTitle}
            </h1>
            <p className="mt-2">{card ? t.order.cardText : t.order.awaitText}</p>
            <p className="mt-4 text-sm text-muted">{t.order.awaitAmount}</p>
            <p className="font-display text-3xl font-extrabold tabular-nums">{tenge(order.invoice!.amount)}</p>
          </>
        ) : (
          <>
            <h1 className="mt-1 text-3xl sm:text-4xl">{status.title}</h1>
            <p className="mt-2">{status.next}</p>
          </>
        )}
        {order.holdUntil && <p className="mt-4 font-semibold text-accent">{t.order.hold(order.holdUntil, daysLeft)}</p>}
        {!!order.payOnline && (
          <form action={payByCard.bind(null, lang, token)} className="mt-5">
            <button className="inline-flex min-h-12 items-center justify-center rounded-xl bg-accent px-6 font-semibold text-white transition-colors hover:bg-accent-dark">
              {t.order.payCard(tenge(order.payOnline))}
            </button>
            <p className="mt-2 text-sm text-muted">{t.order.payCardNote}</p>
          </form>
        )}
        {sp.payError === "1" && <p className="mt-3 text-sm font-semibold text-warn">{t.order.payError}</p>}
      </section>

      {isNew && <ClearPicks />}
      {isNew && <SentNotice title={t.order.sentTitle} text={t.order.sentText} wa={waLink(t.meta.order(order.orderNumber))} ok={t.order.sentOk} close={t.order.sentClose} />}
      {isNew && order.status === "new" && (
        <section className={`mt-6 ${box}`}>
          <h2 className="text-lg">{t.order.kaspiTitle}</h2>
          <ol className="mt-2 grid list-decimal gap-1 pl-5 text-sm">
            {t.order.kaspiSteps.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
        </section>
      )}

      {order.status === "confirmed" && !order.invoice && order.holdUntil && order.options.length > 0 && (
        <section className={`mt-6 ${box}`}>
          <h2 className="text-lg">{t.order.optionsTitle(order.holdUntil)}</h2>
          <ul className="mt-2 grid gap-1 text-sm tabular-nums">
            {order.options.map((x) => (
              <li key={x.pct}>{t.order.option(x.pct, tenge(x.prepayment), tenge(x.total))}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted">{t.order.optionsNote}</p>
        </section>
      )}

      {order.invoice?.provider === "kaspi" && !awaiting && (
        <section className={`mt-6 ${box}`}>
          <h2 className="text-lg">{t.order.payNow}</h2>
          <p className="mt-1 font-display text-3xl font-extrabold tabular-nums">{tenge(order.invoice.amount)}</p>
          <p className="mt-2 text-sm">{t.order.invoice}</p>
          <p className="mt-1 text-sm text-muted">{t.order.kaspiNote}</p>
        </section>
      )}

      <section className={`mt-6 ${box}`}>
        <h2 className="text-lg">{t.order.items}</h2>
        <ul className="mt-3 divide-y divide-line text-sm">
          {order.items.map((l) => (
            <li key={l.productId} className="flex justify-between gap-4 py-2">
              <span>
                <VarietyNo n={variety(l.productId)?.number ?? undefined} />
                {variety(l.productId)?.varieties?.[0] ?? t.product(l.color, l.type)} · {l.stems} × {tenge(l.pricePerStem)}
              </span>
              <span className="font-semibold tabular-nums">{tenge(l.sum)}</span>
            </li>
          ))}
          {order.storageFee > 0 && (
            <li className="flex justify-between gap-4 py-2">
              <span>{t.order.storageFee(order.storageDays)}</span>
              <span className="font-semibold tabular-nums">{tenge(order.storageFee)}</span>
            </li>
          )}
        </ul>
        {!!order.prepayOff && <p className="mt-2 text-sm font-semibold text-accent-dark">{t.order.discounted(order.prepayOff)}</p>}
        <p className="mt-2 text-xs text-muted">{order.status === "new" || order.status === "expired" ? t.order.priceNoteNew : t.order.priceNote}</p>
        <dl className="mt-3 grid gap-2 border-t border-line pt-3 text-sm">
          <div className="flex justify-between gap-4"><dt>{t.order.total}</dt><dd className="font-semibold tabular-nums">{tenge(order.total)}</dd></div>
          <div className="flex justify-between gap-4"><dt>{t.order.paid}</dt><dd className="tabular-nums">{tenge(order.paid)}</dd></div>
          {order.prepaymentDue > 0 && (
            <div className="flex justify-between gap-4"><dt>{t.order.prepay(order.prepaymentPct)}</dt><dd className="tabular-nums">{tenge(order.prepaymentDue)}</dd></div>
          )}
          {/* what is left to pay at pickup once the prepayment still due is in */}
          <div className="flex justify-between gap-4"><dt>{t.order.rest(due)}</dt><dd className="tabular-nums">{tenge(Math.max(0, order.total - order.paid - order.prepaymentDue))}</dd></div>
        </dl>
      </section>

      <section className={`mt-6 grid gap-4 sm:grid-cols-[1fr_1.4fr] ${box}`}>
        <div>
          <h2 className="text-lg">{t.order.pickupTitle}</h2>
          <p className="mt-2 text-sm">{t.dayMonth(order.pickup.date)}, {order.pickup.slot}</p>
          <p className="mt-1 text-sm">{order.pickup.method === "delivery" ? t.order.delivery : t.calc.self}</p>
          {order.pickup.storage && <p className="mt-1 text-sm">{t.order.storage}</p>}
        </div>
        <GreenhouseMap />
      </section>

      <section className={`mt-6 ${box}`}>
        <h2 className="text-lg">{t.order.docsTitle}</h2>
        <ul className="mt-2 grid gap-1 text-sm">
          <li>{t.order.docInvoice}</li>
        </ul>
      </section>

      <section className={`mt-6 ${box}`}>
        <h2 className="text-lg">{t.order.historyTitle}</h2>
        <ol className="mt-2 grid gap-2 text-sm">
          {order.events.map((e) => (
            <li key={e.at + e.type} className="flex justify-between gap-4">
              <span>{eventLabel(e.type)}</span>
              <time dateTime={e.at} className="text-muted">{when(e.at)}</time>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href={waLink(t.wa.order(order.orderNumber))}>
          <Icon name="whatsapp" /> {t.order.write}
        </ButtonLink>
        <ShareButton label={t.order.share} copied={t.order.copied} title={t.meta.order(order.orderNumber)} />
      </div>
    </>
  );
}
