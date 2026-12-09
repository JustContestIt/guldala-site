import greenhouse from "@/assets/greenhouse-wide.jpg";
import { BackButton } from "@/components/BackButton";
import rows from "@/assets/greenhouse-rows.jpg";
import packs from "@/assets/packs.jpg";
import { Photo } from "@/components/Photo";
import { WithTerms } from "@/components/Terms";
import { ButtonLink, SectionTitle } from "@/components/ui";
import { getDict, pageMeta } from "@/lib/dict";

// Photos in the order of t.photos.gallery; the rest are still placeholders. The bulbs-in-soil photo is gone: we grow
// on hydroponics (review 28.11.2026), the trays on racks stand in until a photo of the planting in trays comes
const GALLERY = [greenhouse, undefined, packs, undefined];

export async function generateMetadata() {
  const { t } = await getDict();
  return pageMeta("/o-nas", t.meta.about.title, t.meta.about.description);
}

export default async function AboutPage() {
  const { t, href } = await getDict();
  return (
    <div className="shell py-10 md:py-14">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <div className="flex items-center gap-3">
            <BackButton href={href("/")} label={t.nav.back} />
            <h1 className="text-3xl sm:text-5xl">{t.about.h1}</h1>
          </div>
          <p className="mt-3 text-lg text-muted">{t.about.lead}</p>
          <WithTerms>
            {(x) =>
              t.about.text(x).map((p) => (
                <p key={p} className="mt-4">
                  {p}
                </p>
              ))
            }
          </WithTerms>
          <ButtonLink href={href("/tulpan/sorta")} className="mt-6">
            {t.home.ctaSorts}
          </ButtonLink>
        </div>
        <Photo label={t.photos.aboutHero} src={rows} ratio="4/5" priority sizes="(min-width: 768px) 50vw, 100vw" />
      </div>

      <section className="mt-16">
        <SectionTitle title={t.about.galleryTitle} />
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {t.photos.gallery.map((g, i) => (
            <li key={g}><Photo label={g} src={GALLERY[i]} ratio="1/1" sizes="(min-width: 768px) 25vw, 50vw" /></li>
          ))}
        </ul>
      </section>

      <section className="mt-16 rounded-2xl border border-line p-6">
        <h2 className="text-xl">{t.about.reqTitle}</h2>
        <p className="mt-3 text-sm">{t.contacts.address}</p>
        <ButtonLink href={href("/kontakty")} variant="secondary" className="mt-5">{t.nav.contacts}</ButtonLink>
      </section>
    </div>
  );
}
