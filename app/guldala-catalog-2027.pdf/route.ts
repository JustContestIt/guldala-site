import { readFile } from "node:fs/promises";
import { connection } from "next/server";
import { COLOR_HEX, type ColorId } from "@/content/colors";
import { slugOf } from "@/content/varieties";
import { catalogPdf, TEMPLATE, type CatalogEntry } from "@/lib/catalog-pdf";
import { fromRoot } from "@/lib/og";
import { cachedSeason } from "@/lib/season";

// CATALOG_PDF, built from the CRM's numbered varieties (lib/catalog-pdf.ts). Built once per change of that list and kept in
// memory (photos change only with a new deploy); while the CRM is out of reach or has no numbers yet, the client's own
// file it was built from goes out as it is
let built: { key: string; pdf: Promise<Uint8Array> } | null = null;

export async function GET() {
  await connection();
  const entries: CatalogEntry[] = ((await cachedSeason().catch(() => null))?.catalog ?? [])
    .filter((c) => c.color in COLOR_HEX && (c.type === "classic" || c.type === "double"))
    .map((c) => ({ number: c.number, name: c.name, color: c.color as ColorId, type: c.type, slug: slugOf(c.varieties[0] ?? c.name) }));
  let pdf: Uint8Array;
  if (!entries.length) pdf = await readFile(fromRoot(TEMPLATE));
  else {
    const key = JSON.stringify(entries);
    if (built?.key !== key) built = { key, pdf: catalogPdf(entries) };
    const mine = built;
    try {
      pdf = await mine.pdf;
    } catch (e) {
      console.error("[catalog pdf]", e);
      if (built === mine) built = null; // the next request tries again
      pdf = await readFile(fromRoot(TEMPLATE));
    }
  }
  return new Response(pdf as BodyInit, {
    // attachment: a phone's browser ignores the links' `download` and opened the PDF in its viewer, not as a file (client 18.12.2026)
    headers: { "Content-Type": "application/pdf", "Content-Disposition": 'attachment; filename="Guldala Catalog 2027.pdf"', "Cache-Control": "public, max-age=300" },
  });
}
