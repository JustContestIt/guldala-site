import flowers from "@/assets/about-flowers.jpg";
import landscape from "@/assets/about-landscape.jpg";
import cutting from "@/assets/cutting.jpg";
import greenhouse from "@/assets/greenhouse-wide.jpg";
import { BackButton } from "@/components/BackButton";
import rows from "@/assets/greenhouse-rows.jpg";
import loading from "@/assets/loading.jpg";
import packs from "@/assets/packs.jpg";
import planting from "@/assets/planting-trays.jpg";
import { Photo } from "@/components/Photo";
import { WithTerms } from "@/components/Terms";
import { ButtonLink, SectionTitle } from "@/components/ui";
import { getDict, pageMeta } from "@/lib/dict";

// Photos in the order of t.photos.gallery and t.about.directions. about-flowers, about-landscape, cutting, loading and
// planting-trays are generated pictures (11.12.2026): the client allowed any sample photos until they send real ones
// (Алиям, 10.12.2026)
const GALLERY = [greenhouse, cutting, packs, loading];
const DIRECTIONS = [flowers, landscape];

export async function generateMetadata() {
  const { t } = await getDict();
  return pageMeta("/o-nas", t.meta.about.title, t.meta.about.description);
}

export default async function AboutPage() {
  const { t, href } = await getDict();
  return (
    <div className="shell pt-16 pb-10 md:pb-14 xl:pt-14">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <BackButton href={href("/")} label={t.nav.back} />
          <h1 className="text-3xl sm:text-5xl">{t.about.h1}</h1>
          <p className="mt-3 text-lg text-muted">{t.about.lead}</p>
          {t.about.text.map((p) => (
            <p key={p} className="mt-4">
              {p}
            </p>
          ))}
        </div>
        <Photo label={t.photos.aboutHero} src={rows} ratio="4/5" priority sizes="(min-width: 768px) 50vw, 100vw" />
      </div>

      <section className="mt-16">
        <SectionTitle title={t.about.directionsTitle} />
        <div className="grid gap-8 md:grid-cols-2">
          {t.about.directions.map((d, i) => (
            <article key={d.title}>
              <Photo label={d.photo} src={DIRECTIONS[i]} ratio="3/2" sizes="(min-width: 768px) 50vw, 100vw" />
              <h3 className="mt-4 text-xl">{d.title}</h3>
              <p className="mt-2 text-muted">{d.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-16 grid items-center gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-2xl sm:text-3xl">{t.about.tulipTitle}</h2>
          <WithTerms>
            {(x) =>
              t.about.tulipText(x).map((p) => (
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
        <Photo label={t.about.planting} src={planting} ratio="3/2" sizes="(min-width: 768px) 50vw, 100vw" />
      </section>

      {/* Sergey's video about the greenhouse: here only, in a built-in player (Nikita's father, 29.11.2026). The file is
          the clip from the chat cut to its square picture; nothing loads until the visitor presses play */}
      <section className="mt-16">
        <SectionTitle title={t.about.videoTitle} />
        <video controls playsInline preload="none" controlsList="nodownload" poster="/video/teplitsa.jpg" aria-label={t.about.videoTitle} className="aspect-square w-full max-w-xl rounded-2xl bg-night">
          <source src="/video/teplitsa.mp4" type="video/mp4" />
        </video>
      </section>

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
