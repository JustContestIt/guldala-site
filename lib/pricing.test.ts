import { describe, expect, it } from "vitest";
import { almatyDay, bandsOn, pricePerStem, tagPrice } from "./pricing";
import { season } from "./season.fixture";

const grid = season.priceGrid;

describe("season prices", () => {
  it("takes the biggest «от N шт» the whole order reaches, the smallest one below it", () => {
    expect(pricePerStem(grid, 120, "2026-10-21")).toBe(100);
    expect(pricePerStem(grid, 990, "2026-10-21")).toBe(100);
    expect(pricePerStem(grid, 1_000, "2026-10-21")).toBe(90);
    expect(pricePerStem(grid, 60, "2026-10-21")).toBe(100);
    expect(pricePerStem(grid, 1_020, "2027-02-16")).toBe(120);
  });

  it("switches period at Almaty midnight, not UTC", () => {
    expect(almatyDay(new Date("2026-11-30T20:00:00Z"))).toBe("2026-12-01");
    expect(pricePerStem(grid, 120, "2026-11-30")).toBe(100);
    expect(pricePerStem(grid, 120, "2026-12-01")).toBe(130);
  });

  it("has no price after the last period, but keeps the last grid on show", () => {
    expect(pricePerStem(grid, 120, "2027-03-08")).toBeNull();
    expect(bandsOn(grid, "2027-03-08").map((b) => b.pricePerStem)).toEqual([130, 120]);
  });

  it("tags a classic with the grid's lowest price, «от» when a small order pays more, and a double with its own", () => {
    const low = Math.min(...bandsOn(grid, "2026-10-21").map((b) => b.pricePerStem));
    expect(tagPrice(grid, "2026-10-21", "classic", 450)).toEqual({ price: low, from: low < 100 });
    expect(tagPrice(grid, "2026-10-21", "double", 450)).toEqual({ price: 450, from: false });
    expect(tagPrice(grid, "2026-10-21", "double")).toEqual(tagPrice(grid, "2026-10-21", "classic"));
    expect(tagPrice(grid.slice(0, 1), "2026-10-21", "classic")).toEqual({ price: grid[0].pricePerStem, from: false });
    expect(tagPrice([], "2026-10-21", "classic")).toEqual({ price: 0, from: false });
  });
});
