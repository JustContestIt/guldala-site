// Adds a strip with the site's mark under every photo in the build's copy: the Dockerfile runs it before `next build` (client
// 18.12.2026: a photo saved from the site must carry the mark, the pages must look as before). The page draws each image that
// much taller in a box that clips it (lib/photo-band.ts), so the strip never shows there and the page's own mark stays where
// it was; the link previews and the PDF catalog cut the strip off. The photos in git stay clean, and so does `next dev`.
//   NEXT_PUBLIC_PHOTO_BAND=0.16 node scripts/watermark.mjs <root>   — the strip's height to the photo's; rewrites <root>/assets/**/*.jpg
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const GREEN = "#15231B"; // the link previews' dark green

// The photo with the strip under it: `band` of the photo's height, the white mark at the strip's right end
export async function withBand(photo, band, markFile) {
  // turned upright first: a phone's photo may say how to turn it, and the new file says nothing
  const { data, info } = await sharp(photo).rotate().raw().toBuffer({ resolveWithObject: true });
  const strip = Math.round(info.height * band);
  const size = Math.round(strip * 0.76);
  const gap = Math.round((strip - size) / 2);
  const mark = await sharp(markFile).resize(size, size).png().toBuffer();
  const tall = await sharp(data, { raw: info }).extend({ bottom: strip, background: GREEN }).raw().toBuffer({ resolveWithObject: true });
  return sharp(tall.data, { raw: tall.info })
    .composite([{ input: mark, left: info.width - gap - size, top: info.height + gap }])
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = process.argv[2];
  const band = Number(process.env.NEXT_PUBLIC_PHOTO_BAND);
  if (!root || !(band > 0)) throw new Error("usage: NEXT_PUBLIC_PHOTO_BAND=0.16 node scripts/watermark.mjs <root> — rewrites the photos under <root>/assets");
  // the photos are the JPEGs under assets/ (its PNG is the mark itself); not public/: the letters' logo and the video's poster
  const files = (await readdir(path.join(root, "assets"), { recursive: true })).filter((f) => /\.jpe?g$/i.test(f));
  for (const f of files) {
    const full = path.join(root, "assets", f);
    await writeFile(full, await withBand(await readFile(full), band, path.join(root, "assets/watermark.png")));
  }
  console.log(`watermark: ${files.length} photos`);
}
