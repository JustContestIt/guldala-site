import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { expect, it } from "vitest";
import { withBand } from "./watermark.mjs";

it("puts a strip with the mark under the photo and leaves the photo as it was", async () => {
  const red = await sharp({ create: { width: 1000, height: 500, channels: 3, background: "#ff0000" } }).jpeg().toBuffer();
  const out = await withBand(red, 0.2, fileURLToPath(new URL("../assets/watermark.png", import.meta.url)));
  const { data, info } = await sharp(out).raw().toBuffer({ resolveWithObject: true });
  expect([info.width, info.height]).toEqual([1000, 600]);
  const red_ = (x: number, y: number) => data[(y * info.width + x) * info.channels];
  expect(red_(10, 10)).toBeGreaterThan(200); // the photo: still red
  expect(red_(400, 499)).toBeGreaterThan(200); // up to its last row
  expect(red_(10, 550)).toBeLessThan(60); // the strip: dark green, no mark at its left end
  const mark = [...Array(76 * 76).keys()].map((i) => red_(1000 - 12 - 76 + (i % 76), 500 + 12 + Math.floor(i / 76)));
  expect(Math.max(...mark)).toBeGreaterThan(200); // the white mark at its right end
});
