import { expect, it } from "vitest";
import { groupOf, lineOf, shadesOf, slugOf, VARIETIES, varietyNo, withStock } from "../content/varieties";
import { linesFromPicks } from "./order";
import { activeFilters, categoryOf, matches, readFilters, writeFilters } from "./catalog";

it("reads only known filter values from the query", () => {
  expect(readFilters(new URLSearchParams("q=Strong&color=red&color=nope&type=double&stock=1&tall=1&two=1&view=list"))).toEqual({
    q: "Strong",
    colors: ["red"],
    type: "double",
    stock: true,
    twoTone: true,
    view: "list",
  });
  expect(readFilters(new URLSearchParams("color=pink,cream,white&type=x&stock=yes&tall=0&view=table"))).toEqual({
    q: "",
    colors: ["white", "cream", "pink"],
    type: undefined,
    stock: false,
    twoTone: false,
    view: "grid",
  });
});

it("writes the filters back and keeps the WhatsApp token", () => {
  const f = readFilters(new URLSearchParams("q=+love+"));
  expect(writeFilters({ ...f, colors: ["red", "pink"], stock: true }, "?c=abc&color=white")).toBe("?c=abc&q=love&color=red&color=pink&stock=1");
  expect(writeFilters({ ...f, q: "", twoTone: true }, "?tall=1")).toBe("?two=1"); // «Стебель от 50 см» is gone, out of old links too
  expect(writeFilters(readFilters(new URLSearchParams()), "?color=red&view=list")).toBe("");
});

it("matches the name or color text, colors, type, stock and two-tone", () => {
  const x = { text: "strong love красные классические", color: "red", type: "classic", inStock: true, twoTone: false } as const;
  const f = readFilters(new URLSearchParams());
  expect(matches(x, f)).toBe(true);
  expect(matches(x, { ...f, q: " Крас " })).toBe(true);
  expect(matches(x, { ...f, q: "gold" })).toBe(false);
  const gold = { ...x, text: "strong gold жёлтые классические" };
  for (const q of ["Желтый", "жёлтый", "желтая", "желт", "классический желтый", "Strong  Gold"]) expect(matches(gold, { ...f, q }), q).toBe(true);
  expect(matches(gold, { ...f, q: "желтый пионовидный" })).toBe(false);
  expect(matches(x, { ...f, colors: ["pink", "red"] })).toBe(true);
  expect(matches(x, { ...f, colors: ["pink"] })).toBe(false);
  expect(matches(x, { ...f, type: "double" })).toBe(false);
  expect(matches({ ...x, inStock: false }, { ...f, stock: true })).toBe(false);
  expect(matches({ ...x, twoTone: true }, { ...f, twoTone: true })).toBe(true);
  expect(matches(x, { ...f, twoTone: true })).toBe(false);
  expect(activeFilters({ ...f, q: "a", colors: ["red", "pink"], type: "double", stock: true, twoTone: true })).toBe(5);
});

it("opens the category from the address, else the first one that has the filtered varieties", () => {
  const items = [
    { text: "a", color: "red", type: "classic", inStock: true, twoTone: false },
    { text: "b", color: "orange", type: "double", inStock: true, twoTone: false },
  ] as const;
  const f = readFilters(new URLSearchParams());
  expect(categoryOf([...items], f)).toBe("classic");
  expect(categoryOf([...items], { ...f, colors: ["orange"] })).toBe("double");
  expect(categoryOf([...items], { ...f, colors: ["orange"], type: "classic" })).toBe("classic");
  expect(categoryOf([...items], { ...f, q: "nothing" })).toBe("classic");
});

it("groups the varieties as the client's list of 09.12.2026 does: cream apart from white, Argos and Mosni purple", () => {
  const of = (color: string) => VARIETIES.filter((v) => v.color === color).map((v) => v.slug);
  expect(of("white")).toEqual(["polar-bear", "mrs-medvedeva"]);
  expect(of("cream")).toEqual(["fun-for-two", "cheers", "avant-garde"]);
  expect(of("purple")).toEqual(["argos", "mosni", "bullit", "fortress"]);
  expect(shadesOf({ color: "white", type: "classic" })).toEqual(["white"]);
  expect(VARIETIES).toHaveLength(28);
});

it("a name the seller adds on the CRM's Склад is a variety of that line and is ordered with it (Nikita 10.12.2026)", () => {
  for (const v of VARIETIES) expect(slugOf(v.name)).toBe(v.slug); // the CRM's list of today's names adds nothing
  expect(withStock([{ color: "white", type: "classic", varieties: VARIETIES.map((v) => v.name) }])).toEqual(VARIETIES);
  const stock = [{ productId: "w", color: "white" as const, type: "classic" as const, varieties: ["Polar Bear", "Royal Virgin", " ", "Белая ночь", "royal  virgin"] }];
  const all = withStock(stock);
  expect(all.slice(VARIETIES.length).map((v) => [v.slug, v.name, v.color, v.type])).toEqual([
    ["royal-virgin", "Royal Virgin", "white", "classic"],
    ["belaya-noch", "Белая ночь", "white", "classic"],
  ]);
  expect(groupOf({ slug: "polar-bear", color: "white", type: "classic" }, all, stock)).toEqual(["polar-bear", "mrs-medvedeva", "royal-virgin", "belaya-noch"]);
  expect(linesFromPicks({ "royal-virgin": 3, "polar-bear": 2 }, all, stock)).toEqual({
    lines: [{ productId: "w", packs: 5 }],
    sorts: [
      { name: "Polar Bear", packs: 2 },
      { name: "Royal Virgin", packs: 3 },
    ],
  });
});

it("a variety the Склад keeps as its own product takes its own stock and its own order line (Nikita 12.12.2026)", () => {
  const stock = [
    { productId: "y", color: "yellow" as const, type: "classic" as const, varieties: ["Strong Gold", "Novi Sun"] }, // the old line still lists it
    { productId: "n", color: "yellow" as const, type: "classic" as const, varieties: ["Novi Sun"] },
  ];
  const all = withStock(stock);
  const of = (slug: string) => lineOf({ slug, color: "yellow", type: "classic" }, stock)?.productId;
  expect([of("strong-gold"), of("novi-sun"), of("golden-apeldoorn")]).toEqual(["y", "n", "y"]); // a name on no product: the color's first
  expect(groupOf(all.find((v) => v.slug === "novi-sun")!, all, stock)).toEqual(["novi-sun"]);
  expect(linesFromPicks({ "strong-gold": 2, "novi-sun": 3 }, all, stock).lines).toEqual([
    { productId: "y", packs: 2 },
    { productId: "n", packs: 3 },
  ]);
});

it("a variety takes the catalog number of the product that names it, «09» as the PDF writes it (Nikita 15.12.2026)", () => {
  const all = withStock([
    { color: "red", type: "classic", varieties: ["Strong Love"], number: 9 },
    { color: "red", type: "classic", varieties: ["First Star"], number: null },
  ]);
  expect(all.find((v) => v.slug === "strong-love")?.no).toBe(9);
  expect(all.find((v) => v.slug === "first-star")?.no).toBeUndefined();
  const stock = [{ productId: "s", color: "red" as const, type: "classic" as const, varieties: ["Strong Love"], number: 9 }];
  expect(linesFromPicks({ "strong-love": 2 }, withStock(stock), stock).sorts).toEqual([{ name: "09 Strong Love", packs: 2 }]);
  expect(varietyNo(9)).toBe("09");
  expect(varietyNo(28)).toBe("28");
});
