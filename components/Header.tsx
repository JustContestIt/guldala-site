import Link from "next/link";
import type { Dict } from "@/content/dict/ru";
import { CATALOG_PDF, waLink } from "@/content/site";
import { getDict } from "@/lib/dict";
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
  const nav: [string, string][] = botanica
    ? botanicaNav(t, href)
    : [
        [href("/tulpan"), t.nav.tulpan],
        [href("/tulpan/sorta"), t.nav.sorta],
        [href("/o-nas"), t.nav.about],
        [href("/voprosy"), t.nav.faq],
        [href("/kontakty"), t.nav.contacts],
      ];
  // the phone menu as in the client's sheet (03.12.2026): every section in full, with an icon; Botanica keeps its short list
  const phoneNav: [string, string, IconName?][] = botanica
    ? nav
    : [
        [href("/"), t.nav.homePage, "home"],
        [href("/tulpan/sorta"), t.nav.catalog, "grid"],
        [href("/tulpan"), t.nav.terms, "list"],
        [href("/o-nas"), t.nav.about, "leaf"],
        [href("/voprosy"), t.nav.faqFull, "help"],
        [href("/kontakty"), t.nav.contacts, "pin"],
      ];
  const wa = waLink(botanica ? t.wa.botanica : t.wa.hello);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="shell flex h-16 items-center gap-8">
        <Link href={href("/")} className="font-display text-xl font-extrabold tracking-tight">
          {botanica ? "Guldala Botanica" : "Guldala"}
        </Link>
        <nav aria-label={t.nav.main} className="hidden lg:block">
          <ul className="flex gap-6 text-sm">
            {nav.map(([to, label]) => (
              <li key={to}>
                <Link href={to} className="hover:text-accent">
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
          <ButtonLink href={wa} variant="soft" className="max-sm:px-3">
            <Icon name="whatsapp" /> <span className="max-sm:sr-only">{t.wa.short}</span>
          </ButtonLink>
          {!botanica && <CartLink href={href("/tulpan/zakaz")} label={t.nav.cart} unit={t.calc.unit} />}
          <MobileMenu
            nav={phoneNav}
            waHref={wa}
            pdf={botanica ? undefined : [CATALOG_PDF, t.nav.catalogPdf]}
            lang={lang}
            labels={{ menu: t.nav.menu, open: t.nav.open, close: t.nav.close, lang: t.nav.lang, wa: botanica ? t.wa.button : t.nav.manager }}
          />
        </div>
      </div>
    </header>
  );
}
