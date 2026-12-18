import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import type { Shade } from "@/content/colors";
import { VARIETY_PHOTOS } from "@/content/variety-photos";
import { VARIETIES } from "@/content/varieties";
import { photoHeight } from "./photo-band";

export const ogSize = { width: 1200, height: 630 };
export const ogType = "image/jpeg";

// The first photo of a variety on disk (assets/varieties/<slug>_N.jpg, see content/variety-photos.ts)
export const varietyPhoto = (slug: string) => `assets/varieties/${slug}_1.jpg`;

// One variety per color, the same picks as the home color tiles: the first with a photo
export const byColor = (colors: Shade[]) => colors.map((c) => varietyPhoto(VARIETIES.find((v) => v.shades[0] === c && VARIETY_PHOTOS[v.slug])!.slug));

const PHOTO_W = 600;

// the site's watermark at 75 %, as on the site's photos
export const siteMark = (size: number) =>
  sharp(fromRoot("assets/watermark.png"))
    .resize(size)
    .composite([{ input: Buffer.from([0, 0, 0, 191]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: "dest-in" }])
    .png()
    .toBuffer();
// not traced: a dynamic path would pull the whole project into the standalone build; the Dockerfile copies assets/ itself
export const fromRoot = (path: string) => join(/* turbopackIgnore: true */ process.cwd(), path);

// Link preview: the text on the brand green at left, our photos at right (four make a 2×2 grid), no photos = text only.
// Sent as JPEG: WhatsApp drops previews heavier than ~300 KB and a PNG with a photo is ~1 MB.
// Golos covers Latin, Russian and Kazakh letters (Manrope has no ә ғ қ ң ұ); latin-ext has ₸.
// `price` goes under the title in yellow, `note` under it in small type (home, Алиям 18.12.2026: variant C)
export async function ogCard(eyebrow: string, title: string, photos: string[] = [], { brand = "Guldala", price = "", note = "" } = {}) {
  // one family name per subset: satori keeps only the first file of a repeated name
  const subsets = ["latin", "latin-ext", "cyrillic", "cyrillic-ext"];
  const fonts = await Promise.all(
    subsets.map(async (s) => ({ name: `Golos-${s}`, data: await readFile(fromRoot(`assets/golos-800-${s}.woff`)), weight: 800 as const, style: "normal" as const })),
  );
  const [w, h] = photos.length > 1 ? [PHOTO_W / 2, ogSize.height / 2] : [PHOTO_W, ogSize.height];
  // a preview is a picture anyone can save from a chat (client 18.12.2026): the photo without the file's strip (lib/photo-band.ts),
  // the site's mark in its corner as on the page
  const size = Math.round(w * 0.2);
  const mark = photos.length ? await siteMark(size) : null;
  const images = await Promise.all(
    photos.map(async (p) => {
      const { width = 0, height = 0 } = await sharp(fromRoot(p)).metadata();
      const jpg = await sharp(fromRoot(p))
        .extract({ left: 0, top: 0, width, height: photoHeight(height) })
        .resize(w, h)
        .composite([{ input: mark!, left: w - size - 20, top: h - size - 20 }])
        .jpeg({ quality: 90 })
        .toBuffer();
      return `data:image/jpeg;base64,${jpg.toString("base64")}`;
    }),
  );
  const png = await new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#15231B", color: "#FFFFFF", fontFamily: subsets.map((s) => `Golos-${s}`).join(", ") }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "64px 56px 72px 64px" }}>
          <div style={{ display: "flex", fontSize: 36, letterSpacing: -0.5 }}>{brand}</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 28, color: "#9FD0B5" }}>{eyebrow}</div>
            <div style={{ display: "flex", marginTop: 18, fontSize: images.length ? 58 : 72, lineHeight: 1.08, letterSpacing: -1 }}>{title}</div>
            {price && <div style={{ display: "flex", marginTop: 6, fontSize: 58, lineHeight: 1.08, letterSpacing: -1, color: "#FFD27A" }}>{price}</div>}
            {note && <div style={{ display: "flex", marginTop: 22, fontSize: 26, lineHeight: 1.3, color: "#D6E6DC" }}>{note}</div>}
          </div>
        </div>
        {images.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", width: PHOTO_W, height: ogSize.height }}>
            {images.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- satori draws plain <img>
              <img key={i} src={src} width={w} height={h} alt="" />
            ))}
          </div>
        )}
      </div>
    ),
    { ...ogSize, fonts },
  ).arrayBuffer();
  const jpeg = await sharp(Buffer.from(png)).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": ogType } });
}
