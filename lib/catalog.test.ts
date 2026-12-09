import { expect, it } from "vitest";
import { shadesOf, VARIETIES } from "../content/varieties";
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
