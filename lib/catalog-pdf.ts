// The PDF catalog builds itself (Nikita 15.12.2026): the client's own pages of assets/catalog/template.pdf (the cover,
// «О компании», the contacts block, the seal) around variety pages drawn from the CRM's catalog numbers and the site's
// covers, in the template's look. Stock never changes the list: it is every numbered product, on sale or not.
// Positions come from lib/catalog-layout.ts, from the page's top; pdf-lib counts y from the bottom.
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, popGraphicsState, pushGraphicsState, rgb, setCharacterSpacing, type PDFFont, type PDFPage } from "pdf-lib";
import sharp from "sharp";
import { COLOR_HEX } from "@/content/colors";
import { ru } from "@/content/dict/ru";
import { varietyNo } from "@/content/varieties";
import { CAPTION, CONTACTS, H, IMG, layout, LINE, LINE1, NAME_W, SEAL, wrapWords, type CatalogEntry } from "./catalog-layout";
import { fromRoot, varietyPhoto } from "./og";

export type { CatalogEntry };

export const TEMPLATE = "assets/catalog/template.pdf"; // the client's catalog of 12.12.2026: pages 1–2 and pieces of 3 and 6 are reused
const YEAR = "2027"; // the season of CATALOG_PDF; a new season = a new template and this year

const GREEN = rgb(0x2d / 255, 0x3e / 255, 0x26 / 255);
const GOLD = rgb(0xb0 / 255, 0x83 / 255, 0x2f / 255);
const PAPER = "#F3F0E8";
const PX = 690 / IMG.w; // the template's photos are 690 × 870 px

// Letter-spaced text, as the template's titles and labels; y is the baseline from the top
function spaced(page: PDFPage, text: string, x: number, y: number, font: PDFFont, size: number, color: ReturnType<typeof rgb>, spacing: number) {
  page.pushOperators(pushGraphicsState(), setCharacterSpacing(spacing));
  page.drawText(text, { x, y: H - y, font, size, color });
  page.pushOperators(popGraphicsState());
}
const spacedWidth = (text: string, font: PDFFont, size: number, spacing: number) => font.widthOfTextAtSize(text, size) + spacing * (text.length - 1);

// A cover cut to the template's 4:5, the site's watermark in its corner, rounded corners on the page's paper
async function photo(slug: string, mark: Buffer) {
  const file = fromRoot(varietyPhoto(slug));
  if (!existsSync(file)) return null;
  const r = Math.round(4 * PX);
  const mask = Buffer.from(`<svg width="690" height="870"><rect width="690" height="870" rx="${r}" ry="${r}"/></svg>`);
  const cut = await sharp(file)
    .resize(690, 870, { fit: "cover" })
    .composite([
      { input: mark, left: 690 - 160 - 24, top: 870 - 160 - 24 },
      { input: mask, blend: "dest-in" },
    ])
    .png()
    .toBuffer();
  // a second pass: sharp flattens before it composites, whatever the order of the calls
  return sharp(cut).flatten({ background: PAPER }).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
}

export async function catalogPdf(entries: CatalogEntry[]): Promise<Uint8Array> {
  const read = (p: string) => readFile(fromRoot(p));
  const [tpl, serifBytes, sansBytes, boldBytes] = await Promise.all([
    read(TEMPLATE),
    read("assets/catalog/Lora-SemiBold.ttf"),
    read("assets/catalog/Montserrat-SemiBold.ttf"),
    read("assets/catalog/Montserrat-Bold.ttf"),
  ]);
  // the site's watermark at 75 %, as on the site's photos
  const mark = await sharp(fromRoot("assets/watermark.png"))
    .resize(160)
    .composite([{ input: Buffer.from([0, 0, 0, 191]), raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: "dest-in" }])
    .png()
    .toBuffer();

  const template = await PDFDocument.load(tpl);
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`Guldala — каталог тюльпанов ${YEAR}`);
  doc.setAuthor("Guldala Tulpan");
  const serif = await doc.embedFont(new Uint8Array(serifBytes), { subset: true });
  const sans = await doc.embedFont(new Uint8Array(sansBytes), { subset: true });
  const bold = await doc.embedFont(new Uint8Array(boldBytes), { subset: true });
  const pages = layout(entries, (name) => wrapWords(name, (s) => sans.widthOfTextAtSize(s, 9.5), NAME_W));

  for (const p of await doc.copyPages(template, [0, 1])) doc.addPage(p);
  const box = (b: { x: number; y: number; w: number; h: number }) => ({ left: b.x, right: b.x + b.w, top: H - b.y, bottom: H - b.y - b.h });
  const [seal, contacts] = await doc.embedPages([template.getPage(2), template.getPage(5)], [box(SEAL), box(CONTACTS)]);
  const images = new Map(
    await Promise.all(
      entries.map(async (e) => {
        const jpg = await photo(e.slug, mark);
        // a copy: pdf-lib reads a JPEG's bytes from the start of its ArrayBuffer, a Node Buffer may sit further in (production build)
        return [e.slug, jpg && (await doc.embedJpg(new Uint8Array(jpg)))] as const;
      }),
    ),
  );

  pages.forEach((p, i) => {
    const page = doc.addPage([595.92, H]);
    page.drawRectangle({ x: 0, y: 0, width: 595.92, height: H, color: rgb(0xf3 / 255, 0xf0 / 255, 0xe8 / 255) });
    if (p.title) {
      spaced(page, ru.types[p.title].toUpperCase(), 51, 79.5, serif, 22, GREEN, 1.2);
      page.drawRectangle({ x: 51, y: H - 97.5, width: 493.5, height: 0.7, color: GOLD });
    }
    for (const l of p.labels) spaced(page, ru.colors[l.color].toUpperCase(), l.x, l.y + 8.4, bold, 9, GOLD, 2.2);
    for (const c of p.cells) {
      const img = images.get(c.entry.slug);
      const y = H - c.y - IMG.h;
      if (img) page.drawImage(img, { x: c.x, y, width: IMG.w, height: IMG.h });
      else {
        // no photo yet (a variety added on the CRM's Склад): its colour, as the site's placeholder
        page.drawRectangle({ x: c.x, y, width: IMG.w, height: IMG.h, color: rgb(0xe6 / 255, 0xf1 / 255, 0xea / 255) });
        const hex = COLOR_HEX[c.entry.color];
        page.drawCircle({ x: c.x + IMG.w / 2, y: y + IMG.h / 2, size: 20, color: rgb(parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255), borderColor: rgb(0.85, 0.85, 0.85), borderWidth: 0.5 });
      }
      const base = c.y + IMG.h + CAPTION + 9.4;
      const no = varietyNo(c.entry.number);
      page.drawText(no, { x: c.x, y: H - base, font: serif, size: 11, color: GOLD });
      const nameX = c.x + serif.widthOfTextAtSize(no, 11) + 6;
      c.lines.forEach((t, k) => page.drawText(t, { x: nameX, y: H - base - k * 11.3, font: sans, size: 9.5, color: GREEN }));
    }
    if (p.contacts !== null) page.drawPage(contacts, { x: CONTACTS.x, y: H - p.contacts - CONTACTS.h });
    // the seal only where nothing stands under it
    const busy =
      p.cells.some((c) => c.x + IMG.w > SEAL.x && c.y + IMG.h + CAPTION + LINE1 + (c.lines.length - 1) * LINE > SEAL.y) ||
      (p.contacts !== null && p.contacts + CONTACTS.h > SEAL.y);
    if (!busy) page.drawPage(seal, { x: SEAL.x, y: H - SEAL.y - SEAL.h });
    const n = String(i + 3).padStart(2, "0");
    spaced(page, `GULDALA / СЕЗОН ${YEAR}`, 51, 806, sans, 7, GREEN, 1);
    spaced(page, n, 543.3 - spacedWidth(n, sans, 7, 1), 806, sans, 7, GREEN, 1);
  });
  return doc.save();
}
