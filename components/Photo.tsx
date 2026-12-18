import Image, { getImageProps, type StaticImageData } from "next/image";
import watermark from "@/assets/watermark.png";
import { getDict } from "@/lib/dict";
import { banded } from "@/lib/photo-band";

// Photo slot: a real photo when `src` is given, otherwise a placeholder; every label is listed in content/PHOTO-BRIEF.md.
// With a photo the label is its alt text
export async function Photo({
  label,
  src,
  phone,
  sizes = "100vw",
  priority,
  ratio,
  swatch,
  dark,
  position,
  origin,
  className = "",
}: {
  label: string;
  src?: StaticImageData;
  phone?: { src: StaticImageData; sizes: string }; // its own crop under 640 px (Tailwind's sm), so a phone loads only what it shows
  sizes?: string; // how wide the photo is drawn, so the browser picks a sharp enough file
  priority?: boolean; // the first screen's photo: loaded at once
  ratio?: "4/5" | "3/2" | "1/1";
  swatch?: string;
  dark?: boolean;
  position?: [number, number]; // the photo's object-position in %, when not the centre
  origin?: [number, number]; // its transform-origin in %, for a zoom set by className
  className?: string;
}) {
  const { t } = await getDict();
  const style = ratio ? { aspectRatio: ratio } : undefined;
  if (src) {
    const img = (
      <Image
        src={src}
        alt={label}
        fill
        // a preload link cannot tell a phone from a computer: with a phone crop it would fetch the big photo too
        preload={priority && !phone}
        loading={priority ? "eager" : undefined}
        fetchPriority={priority ? "high" : undefined}
        sizes={sizes}
        placeholder={src.blurDataURL ? "blur" : "empty"}
        className="object-cover"
        // the file's strip with the mark falls below the box (lib/photo-band.ts)
        style={banded(position, origin)}
      />
    );
    return (
      <div className={`relative overflow-hidden rounded-2xl bg-mint ${className}`} style={style}>
        {phone ? (
          <picture>
            <source media="(width < 40rem)" srcSet={getImageProps({ src: phone.src, alt: "", fill: true, sizes: phone.sizes }).props.srcSet} sizes={phone.sizes} />
            {img}
          </picture>
        ) : (
          img
        )}
        {/* watermark over the whole photo: a right-click or long-press hits it, not the image, so no casual "save image". The
            logo in the bottom-right corner as in the catalog PDF, off the flower (Nikita 07.12.2026); on a phone the hero's
            card hides it there. A file that does get out has its own mark, on a strip under the photo (lib/photo-band.ts).
            shortcut: the Tulpan logo on every photo, Botanica has only placeholders now; give it its own mark with its photos */}
        <span aria-hidden="true" className="absolute inset-0 flex items-end justify-end p-3 select-none sm:p-4">
          <Image
            src={watermark}
            alt=""
            className="pointer-events-none h-auto w-[22%] max-w-24 opacity-75 drop-shadow-[0_1px_2px_rgb(0_0_0/0.45)]"
          />
        </span>
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={`${t.photo.aria}: ${label}`}
      className={`relative overflow-hidden rounded-2xl ${dark ? "bg-night-soft" : "bg-mint"} ${className}`}
      style={style}
    >
      {swatch && (
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 aspect-square w-[36%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/10"
          style={{ background: swatch }}
        />
      )}
      <span
        aria-hidden="true"
        className={`absolute left-3 top-3 max-w-[85%] rounded-lg px-2 py-1 text-xs ${dark ? "bg-night/80 text-night-text" : "bg-white/85 text-muted"}`}
      >
        [{t.photo.tag}: {label}]
      </span>
    </div>
  );
}
