import { expect, it } from "vitest";
import { markPlace, shownPart } from "./watermark.mjs";

it("finds the part of a photo a cover box shows", () => {
  expect(shownPart(1000, 1000, { r: 4 / 5 })).toEqual([100, 0, 900, 1000]); // a square in a 4:5 box loses its sides
  expect(shownPart(1500, 1000, { r: 3, x: 0.3 })).toEqual([0, 250, 1500, 750]); // a wide box cuts top and bottom
  expect(shownPart(2000, 1000, { r: 1, x: 0.3 })).toEqual([300, 0, 1300, 1000]); // 30 % across
});

it("puts the mark in the corner every box shows", () => {
  expect(markPlace(1000, 1000, [])).toEqual({ size: 220, left: 740, top: 740 }); // drawn whole: the photo's own corner
  // square cards and 4:5 covers: inside the 4:5 part, so a cover does not cut it
  const { size, left, top } = markPlace(1000, 1000, [{ r: 1 }, { r: 4 / 5 }]);
  expect(left + size).toBeLessThan(900);
  expect(top + size).toBeLessThan(1000);
});
