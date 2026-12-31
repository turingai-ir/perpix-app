import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, test } from "vite-plus/test";
import { Badge } from "../src/components/badge.tsx";
import { Card } from "../src/components/card.tsx";
import { IconWell } from "../src/components/icon-well.tsx";
import { HUE_CLASS, HUES } from "../src/lib/hue.ts";

const read = (name) =>
  readFileSync(new URL(`../src/styles/${name}`, import.meta.url), "utf8");
const css = { palette: read("palette.css"), tokens: read("tokens.css") };
const theme = read("theme.css");
const render = (...args) => renderToStaticMarkup(h(...args));

const inTheme = (sheet, isDark) => {
  const start = sheet.lastIndexOf("\n.dark {");
  return isDark ? sheet.slice(start) : sheet.slice(0, start);
};
/** The value of a token, followed through `var()`; `.dark` falls back to what it does not change. */
function resolve(name, isDark) {
  const find = (dark) =>
    Object.values(css)
      .map(
        (sheet) =>
          inTheme(sheet, dark).match(new RegExp(`--${name}: ([^;]+);`))?.[1],
      )
      .find(Boolean);
  const value = (isDark && find(true)) || find(false);
  assert.ok(value, name);
  const alias = value.match(/^var\(--([\w-]+)\)$/)?.[1];
  return alias ? resolve(alias, isDark) : value;
}
function rgb(name, isDark) {
  const [L, C, H] = resolve(name, isDark)
    .match(/^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/)
    .slice(1)
    .map(Number);
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => {
    const c = Math.min(1, Math.max(0, v));
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  });
}
const mix = (top, under, share) =>
  top.map((v, i) => v * share + under[i] * (1 - share));
const luminance = (color) => {
  const [r, g, b] = color.map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("hues", () => {
  for (const isDark of [false, true]) {
    for (const hue of HUES) {
      test(`${hue} keeps its contrast in ${isDark ? "dark" : "light"}`, () => {
        const share = (name) => Number.parseFloat(resolve(name, isDark)) / 100;
        const card = rgb("card", isDark);
        const fill = rgb(`hue-${hue}-fill`, isDark);
        // A well or badge may sit on the washed corner of a card of the same hue.
        const wash = mix(fill, card, share("hue-wash-share"));
        const soft = mix(fill, wash, share("hue-soft-share"));
        assert.ok(contrast(rgb(`hue-${hue}`, isDark), soft) >= 3, "symbol");
        assert.ok(contrast(rgb(`hue-${hue}-ink`, isDark), soft) >= 4.5, "text");
        const ink = rgb("foreground", isDark);
        assert.ok(contrast(mix(ink, wash, 0.8), wash) >= 4.5, "secondary text");
      });
    }
  }

  test("every hue has its utility", () => {
    for (const hue of HUES) {
      assert.equal(HUE_CLASS[hue], `hue-${hue}`);
      assert.ok(theme.includes(`@utility hue-${hue} {`), hue);
    }
  });

  test("components take a hue and stay as they were without one", () => {
    assert.match(
      render(IconWell, { hue: "cyan" }),
      /hue-cyan[^"]*bg-\(--hue-soft\)/,
    );
    assert.match(render(Card, { hue: "green" }), /hue-green hue-wash/);
    assert.match(render(Badge, { hue: "amber" }, "x"), /hue-amber/);
    for (const part of [IconWell, Card, Badge])
      assert.doesNotMatch(render(part, {}, "x"), /hue-/);
  });
});
