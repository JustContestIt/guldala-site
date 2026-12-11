import Link from "next/link";
import { Suspense } from "react";
import type { Dict } from "@/content/dict/ru";
import { CATALOG_PDF, waLink } from "@/content/site";
import { VARIETIES, withStock } from "@/content/varieties";
import { getDict } from "@/lib/dict";
import { getSeason } from "@/lib/season";
import { Icon, type IconName } from "./icons";
import { LangSwitch } from "./LangSwitch";
import { MobileMenu } from "./MobileMenu";
import { CartLink } from "./Picks";
import { ButtonLink } from "./ui";

export const botanicaNav = (t: Dict, href: (p: string) => string): [string, string][] => [
  [href("/rasteniya"), t.botanica.plantsTitle],
  [href("/proekty"), t.botanica.projectsTitle],
  [`${href("/")}#zayavka`, t.botanica.leadTitle],
];

// `botanica`: the Botanica landing on botanica.<domain> — its own name and menu, no tulips; paths there are short (/rasteniya)
export async function Header({ botanica = false }: { botanica?: boolean }) {
  const { lang, t, href } = await getDict();
  const nav: [string, string, IconName?][] = botanica
    ? botanicaNav(t, href)
    : [
        [href("/tulpan"), t.nav.tulpan, "list"],
        [href("/tulpan/sorta"), t.nav.sorta, "grid"],
        [href("/korporativnye-bukety"), t.nav.bouquets, "box"],
        [href("/o-nas"), t.nav.about, "leaf"],
        [href("/voprosy"), t.nav.faq, "help"],
        [href("/kontakty"), t.nav.contacts, "pin"],
      ];
  // the phone menu: the desktop's names and order with icons, «Главная» on top (09.12.2026); Botanica keeps its short list
  const phoneNav = botanica ? nav : [[href("/"), t.nav.homePage, "home"] as [string, string, IconName], ...nav];
  const wa = waLink(botanica ? t.wa.botanica : t.wa.hello);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="shell flex h-16 items-center gap-3 lg:gap-6 xl:gap-8">
        {/* RU · KZ beside the name on a phone, out of the menu (Nikita 12.12.2026); on a computer it stays by WhatsApp */}
        <div className="flex items-center gap-2">
          <Link href={href("/")} className="font-display text-xl font-extrabold tracking-tight">
            {botanica ? "Guldala Botanica" : "Guldala"}
          </Link>
          <LangSwitch lang={lang} label={t.nav.lang} className="lg:hidden" />
        </div>
        {/* six sections since «Букеты» (11.12.2026): one line each, tighter up to xl, or the Kazakh names wrapped at 1024 px */}
        <nav aria-label={t.nav.main} className="hidden lg:block">
          <ul className="flex gap-4 text-sm xl:gap-6">
            {nav.map(([to, label]) => (
              <li key={to}>
                <Link href={to} className="whitespace-nowrap hover:text-accent">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <LangSwitch lang={lang} label={t.nav.lang} className="hidden lg:flex" />
          {/* the logo only on a phone: «Заказ» has to fit next to it (review 28.11.2026); WhatsApp, «Заказ» and the menu are all soft, so only a
              filled order stands out, and WhatsApp keeps «Заказ» between it and the menu: a missed tap there would leave the site (08.12.2026) */}
          {/* the icon alone on a phone and up to xl next to the six sections */}
          <ButtonLink href={wa} variant="soft" className="max-sm:px-3 lg:max-xl:px-3">
            <Icon name="whatsapp" /> <span className="max-sm:sr-only lg:max-xl:sr-only">{t.wa.short}</span>
          </ButtonLink>
          {!botanica && (
            <Suspense fallback={<CartLink href={href("/tulpan/zakaz")} label={t.nav.cart} unit={t.calc.unit} />}>
              <Cart href={href("/tulpan/zakaz")} label={t.nav.cart} unit={t.calc.unit} />
            </Suspense>
          )}
          <MobileMenu
            nav={phoneNav}
            waHref={wa}
            pdf={botanica ? undefined : [CATALOG_PDF, t.nav.catalogPdf]}
            labels={{ menu: t.nav.menu, open: t.nav.open, close: t.nav.close, wa: botanica ? t.wa.button : t.nav.manager }}
          />
        </div>
      </div>
    </header>
  );
}

// «Заказ» with the varieties the seller added on the CRM's Склад counted in its badge too: the static shell knows only
// the ones in content/varieties.ts, the rest stream in (as WithTerms does with the pack and the minimum)
async function Cart(props: { href: string; label: string; unit: string }) {
  let extra: string[] = [];
  try {
    extra = withStock((await getSeason()).stock).slice(VARIETIES.length).map((v) => v.slug);
  } catch {} // the CRM is out of reach: the badge counts the varieties it knows
  return <CartLink {...props} extra={extra} />;
}
