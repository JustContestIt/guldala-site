// Where things stand on the PDF catalog's variety pages (lib/catalog-pdf.ts draws them): the client's template measured,
// in points from the page's top left (A4). Pure, so the pages can be checked without drawing them
import type { ColorId, TulipType } from "../content/colors";

export type CatalogEntry = { number: number; name: string; color: ColorId; type: TulipType; slug: string };

export const H = 841.92;
const COLS = [51, 178.5, 306, 433.5];
export const IMG = { w: 110.5, h: 138.7 };
const START = 123.9; // the first group label's top
const LABEL = 21.6; // label top → photo top
export const CAPTION = 7.9; // photo bottom → caption top
export const LINE1 = 12.4; // a one-line caption
export const LINE = 10.3; // each wrapped line more
const ROW_GAP = 24.7; // caption bottom → the next row's photo in a group
const GAP = 26; // caption bottom → the next group's label
const LIMIT = 720; // nothing below this: the footer and the seal
export const NAME_W = 92; // the name's room right of its number
export const CONTACTS = { x: 51, y: 330, w: 493.5, h: 164.2 }; // the dark contacts block on template page 6
export const SEAL = { x: 476.2, y: 711.8, w: 68.3, h: 67.4 }; // the round logo in the bottom right corner of template page 3

type Cell = { entry: CatalogEntry; x: number; y: number; lines: string[] }; // y: the photo's top
export type Page = { title: TulipType | null; labels: { color: ColorId; x: number; y: number }[]; cells: Cell[]; contacts: number | null };

// Pages as the client's designer laid them: a page per type (classic, double), groups by colour in the order of their
// numbers, four photos a row; a group of one row shares it with the next group that fits beside it (yellow + cream),
// a group never breaks across pages; the contacts block after the last group
export function layout(entries: CatalogEntry[], wrap: (name: string) => string[]): Page[] {
  const pages: Page[] = [];
  const sorted = [...entries].sort((a, b) => a.number - b.number);
  type Line = { top: number; col: number; clean: boolean; bottom: number }; // the last row of groups
  let line: Line | null = null;
  const open = (title: TulipType | null) => {
    const page: Page = { title, labels: [], cells: [], contacts: null };
    pages.push(page);
    line = null;
    return page;
  };
  for (const type of new Set(sorted.map((e) => e.type))) {
    let p = open(type);
    const mine = sorted.filter((e) => e.type === type);
    for (const color of new Set(mine.map((e) => e.color))) {
      const group = mine.filter((e) => e.color === color);
      const rows = Array.from({ length: Math.ceil(group.length / 4) }, (_, i) => group.slice(i * 4, i * 4 + 4));
      const rowH = (r: CatalogEntry[]) => IMG.h + CAPTION + LINE1 + (Math.max(...r.map((e) => wrap(e.name).length)) - 1) * LINE;
      const height = LABEL + rows.reduce((a, r) => a + rowH(r), 0) + (rows.length - 1) * ROW_GAP;
      const was = line as Line | null;
      const beside = !!was?.clean && group.length <= 4 - was.col;
      let top = beside ? was!.top : was ? was.bottom + GAP : START;
      if (!beside && was && top + height > LIMIT) {
        p = open(p.title);
        top = START;
      }
      const col = beside ? was!.col : 0;
      p.labels.push({ color, x: COLS[col], y: top });
      let y = top + LABEL;
      for (const r of rows) {
        r.forEach((entry, j) => p.cells.push({ entry, x: COLS[col + j], y, lines: wrap(entry.name) }));
        y += rowH(r) + ROW_GAP;
      }
      line = beside
        ? { ...was!, col: col + group.length, bottom: Math.max(was!.bottom, top + height) }
        : { top, col: rows.length === 1 ? group.length : 4, clean: rows.length === 1, bottom: top + height };
    }
  }
  const end = pages.at(-1);
  const last = line as { bottom: number } | null;
  const top = last ? last.bottom + GAP : START;
  if (!end || top + CONTACTS.h > LIMIT) open(null).contacts = START;
  else end.contacts = top;
  return pages;
}

// Greedy word wrap of a name into its room
export function wrapWords(text: string, width: (s: string) => number, max: number) {
  const out: string[] = [];
  for (const w of text.split(/\s+/).filter(Boolean)) {
    const cur = out.at(-1);
    if (cur !== undefined && width(`${cur} ${w}`) <= max) out[out.length - 1] = `${cur} ${w}`;
    else out.push(w);
  }
  return out.length ? out : [""];
}

