import { expect, it } from "vitest";
import { VARIETIES } from "../content/varieties";
import { layout, wrapWords, type CatalogEntry } from "./catalog-layout";

// the client's catalog of 12.12.2026, by its numbers
const ORDER = ["barre-alta", "first-class", "gabriella", "light-pink-prince", "memphis", "pink-twist", "sissi", "tresor", "strong-love", "first-star", "body-builder", "hennie-van-der-most", "roman-empire", "polar-bear", "mrs-medvedeva", "strong-gold", "novi-sun", "fun-for-two", "cheers", "bullit", "mosni", "fortress", "argos", "delta-storm", "avant-garde", "columbus", "mariage", "icoon"];
const entries: CatalogEntry[] = ORDER.map((slug, i) => {
  const v = VARIETIES.find((x) => x.slug === slug)!;
  return { number: i + 1, name: v.name, color: v.color, type: v.type, slug };
});
const wrap = (name: string) => (name.length > 17 ? [name.slice(0, 14), name.slice(15)] : [name]); // «Hennie van der / Most»

it("lays the catalog out as the client's pages: a type per page, colours in the order of their numbers, contacts last", () => {
  const pages = layout([...entries].reverse(), wrap);
  expect(pages.map((p) => [p.title, p.labels.map((l) => l.color), p.cells.length])).toEqual([
    ["classic", ["pink"], 8],
    ["classic", ["red", "white", "yellow"], 9],
    ["classic", ["cream", "purple", "orange"], 7],
    ["double", ["cream", "pink", "orange"], 4],
  ]);
  expect(pages[0].cells.map((c) => c.entry.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  // two rows of four, the second under the first as in the template (photo tops 145.5 and 329.2)
  expect(pages[0].cells.map((c) => [c.x, Math.round(c.y)])).toEqual([
    [51, 146], [178.5, 146], [306, 146], [433.5, 146],
    [51, 329], [178.5, 329], [306, 329], [433.5, 329],
  ]);
  // a one-row group shares its row with the next one that fits beside it; a two-row group does not
  const [, white, yellow] = pages[1].labels;
  expect([white.x, yellow.x, yellow.y]).toEqual([51, 306, white.y]);
  // the wrapped «Hennie van der Most» pushes the red group's second row down, as in the template (339.8)
  expect(Math.round(pages[1].cells.find((c) => c.entry.number === 13)!.y)).toBe(340);
  expect(pages[3].labels.map((l) => l.x)).toEqual([51, 178.5, 433.5]);
  expect(pages.map((p) => p.contacts)).toEqual([null, null, null, 330.5]);
});

it("a group that doesn't fit goes whole to the next page, and the contacts block to a page of its own", () => {
  const more = [...entries, ...[29, 30, 31, 32, 33, 34, 35, 36, 37].map((number): CatalogEntry => ({ number, name: `New ${number}`, color: "white", type: "double", slug: `new-${number}` }))];
  const pages = layout(more, wrap);
  // three rows of white doubles don't fit under the first row: a page of their own, still «Пионовидные»
  expect(pages.slice(-3).map((p) => [p.title, p.labels.map((l) => l.color), p.cells.length])).toEqual([
    ["double", ["cream", "pink", "orange"], 4],
    ["double", ["white"], 9],
    [null, [], 0],
  ]);
  expect(pages.at(-1)).toEqual({ title: null, labels: [], cells: [], contacts: 123.9 });
});

it("wraps a name by words into its room", () => {
  const width = (s: string) => s.length * 5;
  expect(wrapWords("Hennie van der Most", width, 70)).toEqual(["Hennie van der", "Most"]);
  expect(wrapWords("Icoon", width, 70)).toEqual(["Icoon"]);
});
