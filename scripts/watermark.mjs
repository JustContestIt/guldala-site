// Burns the site's watermark into every photo the site gives out, in place: the Dockerfile runs it on its copy before
// `next build`, so the files in /_next/static/media, a saved image, the link previews and the PDF catalog all carry it
// (client 18.12.2026: no photo off the site without the mark). The photos in git stay clean; `next dev` shows them clean.
//   node scripts/watermark.mjs <root>   — <root> holds assets/; refuses to run without it, as it rewrites files
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const OG = 600 / 630; // a link preview's photo (lib/og.tsx)

// How the site draws a photo with object-fit: cover — each box's width / height and its object-position (x, y, 0–1) — so
// the mark goes into the bottom-right corner of the part every box shows and no box cuts it in half. Not listed: drawn whole
// shortcut: kept by hand; a new page that crops a photo differently needs its box here
export const SHOWN = {
  // square cards, galleries and colour tiles; 4:5 line covers on /tulpan and in the PDF catalog; link previews
  "assets/varieties/": [{ r: 1 }, { r: 4 / 5 }, { r: OG }],
  "assets/about-flowers.jpg": [{ r: 3 / 2 }],
  "assets/about-landscape.jpg": [{ r: 3 / 2 }],
  "assets/planting-trays.jpg": [{ r: 3 / 2 }],
  "assets/packs.jpg": [{ r: 1 }, { r: OG }],
  // the home hero on a computer: 4:5 (a tablet) to 3.4:1 (a wide screen) at 30 % across; the about page's square tile; its preview
  "assets/greenhouse-wide.jpg": [{ r: 4 / 5, x: 0.3 }, { r: 3.4, x: 0.3 }, { r: 1 }, { r: OG }],
  // the about page's 4:5 hero; the home page's 3:2 / 2:1 tile and the /tulpan hero (to 3.4:1) at 60 % down; its preview
  "assets/greenhouse-rows.jpg": [{ r: 4 / 5 }, { r: 3.4, y: 0.6 }, { r: OG }],
  // the home hero on a phone, 1:2 at its narrowest, at 30 % across: the mark stays whole, behind the card
  "assets/greenhouse-phone.jpg": [{ r: 1 / 2, x: 0.3 }],
};
const shownOf = (file) => Object.entries(SHOWN).find(([k]) => file === k || (k.endsWith("/") && file.startsWith(k)))?.[1] ?? [];

// The part [left, top, right, bottom] of a w×h photo that a box of ratio r shows with cover at object-position x, y
export function shownPart(w, h, { r, x = 0.5, y = 0.5 }) {
  if (r > w / h) {
    const top = (h - w / r) * y;
    return [0, top, w, top + w / r];
  }
  const left = (w - h * r) * x;
  return [left, 0, left + h * r, h];
}

// Where the mark goes: its side and top-left corner, in the corner of the part every box shows; as on the site before,
// 22 % of that part's shorter side with 4 % off its edges
export function markPlace(w, h, boxes) {
  const [l, t, r, b] = boxes
    .map((s) => shownPart(w, h, s))
    .reduce((a, p) => [Math.max(a[0], p[0]), Math.max(a[1], p[1]), Math.min(a[2], p[2]), Math.min(a[3], p[3])], [0, 0, w, h]);
  const side = Math.min(r - l, b - t);
  const size = Math.round(side * 0.22);
  const inset = Math.round(side * 0.04);
  return { size, left: Math.round(r - inset - size), top: Math.round(b - inset - size) };
}

// shortcut: the Tulpan logo on every photo, Botanica has only placeholders now; give it its own mark with its photos
// the logo at 75 % with the soft shadow the site's overlay had (drop-shadow 0 1px 2px at 45 % on a ~80 px mark)
async function mark(file, size) {
  const logo = await sharp(file).resize(size, size).png().toBuffer();
  const fade = (alpha) => ({ input: Buffer.from([0, 0, 0, alpha]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: "dest-in" });
  const pad = Math.ceil(size / 20);
  const shadow = await sharp(await sharp(logo).composite([{ input: { create: { width: size, height: size, channels: 4, background: "#000" } }, blend: "in" }, fade(115)]).png().toBuffer())
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: "#0000" })
    .blur(Math.max(0.3, size / 80))
    .png()
    .toBuffer();
  return { logo: await sharp(logo).composite([fade(191)]).png().toBuffer(), shadow, pad, drop: Math.max(1, Math.round(size / 80)) };
}

// the photos: JPEG and WebP under assets/ (the PNG there is the mark itself). Not public/: the letters' logo and the video's
// poster, a frame of the clip that goes out as it is, where a mark would sit on the player's buttons
async function photos(root) {
  const list = await readdir(path.join(root, "assets"), { recursive: true });
  return list.map((f) => `assets/${f.replaceAll("\\", "/")}`).filter((f) => /\.(jpe?g|webp)$/i.test(f));
}

async function main(root) {
  const files = await photos(root);
  for (const file of files) {
    const full = path.join(root, file);
    // turned upright first: a phone's photo may say how to turn it, and the saved file says nothing
    const { data, info } = await sharp(await readFile(full)).rotate().raw().toBuffer({ resolveWithObject: true });
    const at = markPlace(info.width, info.height, shownOf(file));
    const m = await mark(path.join(root, "assets/watermark.png"), at.size);
    const out = sharp(data, { raw: info }).composite([
      { input: m.shadow, left: at.left - m.pad, top: at.top - m.pad + m.drop },
      { input: m.logo, left: at.left, top: at.top },
    ]);
    await writeFile(full, await (/\.webp$/i.test(file) ? out.webp({ quality: 88 }) : out.jpeg({ quality: 88, mozjpeg: true })).toBuffer());
  }
  console.log(`watermark: ${files.length} photos`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = process.argv[2];
  if (!root) throw new Error("usage: node scripts/watermark.mjs <root> — rewrites the photos under <root>/assets");
  await main(root);
}
