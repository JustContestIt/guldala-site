import bag1 from "@/assets/bouquets/bag-1.jpg";
import bag2 from "@/assets/bouquets/bag-2.jpg";
import bag3 from "@/assets/bouquets/bag-3.jpg";
import bag4 from "@/assets/bouquets/bag-4.jpg";
import banner from "@/assets/bouquets/banner.jpg";
import box1 from "@/assets/bouquets/box-1.jpg";
import box2 from "@/assets/bouquets/box-2.jpg";
import box3 from "@/assets/bouquets/box-3.jpg";
import box4 from "@/assets/bouquets/box-4.jpg";
import wrap1 from "@/assets/bouquets/wrap-1.jpg";
import wrap2 from "@/assets/bouquets/wrap-2.jpg";
import wrap3 from "@/assets/bouquets/wrap-3.jpg";
import { BackButton } from "@/components/BackButton";
import { Gallery } from "@/components/Gallery";
import { Icon } from "@/components/icons";
import { Photo } from "@/components/Photo";
import { ButtonLink, SectionTitle } from "@/components/ui";
import { waLink } from "@/content/site";
import { getDict, pageMeta } from "@/lib/dict";

// Photos per kind, in the order of t.bouquets.kinds. All are generated pictures (11.12.2026): the client allowed them until
// they buy the packaging and shoot real bouquets (Алиям, 08.12 and 10.12.2026). box-2, box-4 and bag-4 follow the bouquets
// in the greenhouse video from the chat. 15.12.2026 (Nikita): bouquets are tulips only, no greenery, and only colours the
// catalog has: banner, bag-1, bag-3 and box-2 re-made from themselves (eucalyptus, gypsophila, peach and flamed tulips out).
// shortcut: the photos live in the code and a developer swaps them; the client's admin panel for them is a task of its own
const KINDS = [
  [wrap1, wrap2, wrap3],
  [bag1, bag4, bag2, bag3],
  [box2, box1, box4, box3],
];

export async function generateMetadata() {
  const { t } = await getDict();
  return pageMeta("/korporativnye-bukety", t.meta.bouquets.title, t.meta.bouquets.description);
}

export default async function BouquetsPage() {
  const { t, href } = await getDict();
  const b = t.bouquets;
  return (
    <div className="shell pt-16 pb-10 md:pb-14 xl:pt-14">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <BackButton href={href("/")} label={t.nav.back} />
          <h1 className="text-3xl sm:text-5xl">{b.h1}</h1>
          <p className="mt-3 text-lg text-muted">{b.lead}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {b.perks.map((p) => (
              <li key={p} className="flex items-center gap-2 font-medium">
                <Icon name="check" className="size-5 shrink-0 text-accent" /> {p}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted">{b.how}</p>
        </div>
        <Photo label={b.banner} src={banner} ratio="3/2" priority sizes="(min-width: 768px) 50vw, 100vw" />
      </div>

      {/* no cart: each kind is a photo slider and a WhatsApp button, the rest is agreed with the manager */}
      <section className="mt-16">
        <SectionTitle title={b.kindsTitle} />
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {b.kinds.map((k, i) => (
            <article key={k.title} className="flex flex-col">
              <Gallery
                slides={KINDS[i].map((p, n) => (
                  <Photo key={p.src} label={`${k.title}, ${n + 1}`} src={p} ratio="4/5" sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" />
                ))}
                thumbs={KINDS[i]}
                label={k.title}
                t={{ prev: t.variety.prevPhoto, next: t.variety.nextPhoto }}
              />
              <h3 className="mt-4 text-xl">{k.title}</h3>
              <p className="mt-2 flex-1 text-muted">{k.text}</p>
              <ButtonLink href={waLink(t.wa.bouquets(k.title))} className="mt-4 self-start">
                <Icon name="whatsapp" /> {b.discuss}
              </ButtonLink>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
