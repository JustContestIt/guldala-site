// The Docker build adds a strip with the site's mark under every photo (scripts/watermark.mjs, client 18.12.2026): a saved
// file carries the mark, yet the page looks as before. The image is drawn that much taller in its box, which clips it, with its
// object-position moved up to match, so the box shows the same part of the photo and the strip always falls below the box.
// `next dev` has the clean photos: no strip (0)
export const BAND = Number(process.env.NEXT_PUBLIC_PHOTO_BAND) || 0;

// The style of an <img> drawn with cover in a box that clips it; position and origin as object-position and transform-origin
// in % would be without the strip
export const banded = (position: readonly [number, number] = [50, 50], origin?: readonly [number, number]) => ({
  height: `${100 * (1 + BAND)}%`,
  bottom: "auto",
  objectPosition: `${position[0]}% ${position[1] / (1 + BAND)}%`,
  ...(origin && { transformOrigin: `${origin[0]}% ${origin[1] / (1 + BAND)}%` }),
});

// the photo's own height in a file with the strip, for code that crops the file itself (link previews, the PDF catalog)
export const photoHeight = (fileHeight: number) => Math.round(fileHeight / (1 + BAND));
