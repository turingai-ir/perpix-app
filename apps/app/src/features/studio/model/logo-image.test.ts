import { describe, expect, it } from "vite-plus/test";

import { colorsFromPixels } from "./brand-colors";
import { contrast } from "./color";
import {
  LogoRejected,
  MAX_LOGO_CHARS,
  encodeToLimit,
  logoProblem,
} from "./logo-image";

/** An encoder whose answer grows with the picture's area. */
const encoder = (charsPerPixel: number) => (width: number, height: number) =>
  `data:image/webp;base64,${"A".repeat(Math.round(width * height * charsPerPixel))}`;

describe("encodeToLimit", () => {
  it("keeps the ratio and shrinks until the address is short enough", () => {
    const logo = encodeToLimit(2000, 1000, encoder(1));
    expect(logo.src.length).toBeLessThanOrEqual(MAX_LOGO_CHARS);
    expect(logo.width).toBeLessThan(512);
    expect(logo.width / logo.height).toBeCloseTo(2, 1);
  });

  it("never enlarges a small picture", () => {
    expect(encodeToLimit(100, 80, encoder(0.1))).toMatchObject({
      width: 100,
      height: 80,
    });
  });

  it("refuses one that stays too long, and what is not a PNG or WebP", () => {
    expect(() => encodeToLimit(1000, 1000, encoder(50))).toThrow(LogoRejected);
    expect(() => encodeToLimit(10, 10, () => "data:,")).toThrow(LogoRejected);
  });
});

describe("logoProblem", () => {
  it("refuses SVG and big files", () => {
    expect(logoProblem({ type: "image/svg+xml", size: 10 })).toBe("type");
    expect(logoProblem({ type: "image/png", size: 9 * 1024 * 1024 })).toBe(
      "size",
    );
    expect(logoProblem({ type: "image/webp", size: 10 })).toBeNull();
  });
});

describe("colorsFromPixels", () => {
  const pixels = (...runs: [number, number, number, number, number][]) =>
    new Uint8ClampedArray(
      runs.flatMap(([r, g, b, a, count]) =>
        Array.from({ length: count }, () => [r, g, b, a]).flat(),
      ),
    );

  it("takes the strong colour and one of another hue, and a readable ink", () => {
    const found = colorsFromPixels(
      pixels(
        [255, 255, 255, 255, 500],
        [20, 40, 200, 255, 100],
        [240, 140, 0, 255, 40],
        [0, 255, 0, 0, 900],
      ),
    )!;
    expect(found.primary).toBe("#1428c8");
    expect(found.accent).toBe("#f08c00");
    expect(contrast(found.primary, found.onPrimary)).toBeGreaterThanOrEqual(
      4.5,
    );
  });

  it("finds nothing in a clear or white picture", () => {
    expect(colorsFromPixels(pixels([255, 255, 255, 255, 10]))).toBeNull();
    expect(colorsFromPixels(pixels([10, 200, 10, 0, 10]))).toBeNull();
  });
});
