import Link from "next/link";
import { Icon } from "./icons";

// «Назад» floats under the header's left end on every inner page: always there and half see-through, like «Наверх» in the
// opposite corner (Nikita 09.12.2026 evening; before it stood by each page's title and went back along the visitor's path).
// A plain link one level up, to `href`. Up to xl the page's content reaches under it, so each page leaves it room there.
// z: over the catalog's sticky bar (20), under the header and its open phone menu (30)
export function BackButton({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className="fixed top-18 left-4 z-25 grid size-11 place-items-center rounded-full bg-white/80 text-accent shadow-md ring-1 ring-black/5 backdrop-blur hover:bg-white sm:left-6 xl:top-20 print:hidden"
    >
      <Icon name="arrow" className="size-5 rotate-180" strokeWidth={2.2} />
    </Link>
  );
}
