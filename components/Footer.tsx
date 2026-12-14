import Link from "next/link";
import { BOTANICA_URL, CATALOG_PDF, CONTACTS, instagramUrl, SITE_URL, waLink } from "@/content/site";
import { getDict } from "@/lib/dict";
import { botanicaNav } from "./Header";
import { Icon } from "./icons";
import { WithTerms } from "./Terms";

export async function Footer({ botanica = false }: { botanica?: boolean }) {
  const { t, href } = await getDict();
  const nav: [string, string][] = botanica
    ? botanicaNav(t, href)
    : [
        [href("/tulpan"), t.footer.tulpan],
        [href("/tulpan/sorta"), t.nav.sorta],
        [href("/korporativnye-bukety"), t.nav.bouquets],
        [href("/o-nas"), t.nav.about],
        [href("/kontakty"), t.nav.contacts],
      ];
  const instagram = botanica ? CONTACTS.instagramBotanica : CONTACTS.instagramTulpan;
  const ext = { target: "_blank", rel: "noopener noreferrer", className: "flex min-h-8 items-center gap-2 hover:text-white" };
  return (
    <footer className={`bg-night text-night-text ${botanica ? "border-t border-white/10" : ""}`}>
      <div className="shell grid gap-10 py-12 md:grid-cols-3">
        <div>
          <p className="font-display text-xl font-extrabold text-white">{botanica ? "Guldala Botanica" : "Guldala"}</p>
          <p className="mt-3 text-sm">{botanica ? t.botanica.lead : <WithTerms>{(x) => t.footer.about(x)}</WithTerms>}</p>
        </div>
        <nav aria-label={t.nav.sections}>
          <ul className="grid gap-2 text-sm">
            {nav.map(([to, label]) => (
              <li key={to}><Link href={to} className="hover:text-white">{label}</Link></li>
            ))}
            {!botanica && (
              <li>
                <a href={CATALOG_PDF} download="Guldala Catalog 2027.pdf" className="inline-flex items-center gap-2 hover:text-white">
                  <Icon name="download" className="size-4" /> {t.nav.catalogPdf}
                </a>
              </li>
            )}
          </ul>
        </nav>
        <div className="grid content-start gap-2 text-sm">
          <a href={waLink(botanica ? t.wa.botanica : t.wa.hello)} {...ext}>
            <Icon name="whatsapp" className="size-4" /> WhatsApp {CONTACTS.phone}
            {!botanica && `, ${t.contacts.waHours}`}
          </a>
          <a href={instagramUrl(instagram)} {...ext}>
            <Icon name="instagram" className="size-4" /> @{instagram}
          </a>
          {/* the site's own address by the other contacts (Nikita 09.12.2026): it is what a client retypes or passes on */}
          <Link href={href("/")} className={ext.className}>
            <Icon name="globe" className="size-4" /> {new URL(botanica ? BOTANICA_URL : SITE_URL).host}
          </Link>
          <p className="flex items-start gap-2">
            <Icon name="pin" className="mt-0.5 size-4" /> {t.contacts.address}
          </p>
          {!botanica && <p>{t.footer.pickup(t.contacts.hours)}</p>}
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="shell py-5 text-xs">
          © 2026 Guldala
        </p>
      </div>
    </footer>
  );
}
