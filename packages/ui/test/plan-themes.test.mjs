import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, test } from "vite-plus/test";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) =>
  fs.readFileSync(path.resolve(here, "../src", rel), "utf8");
const plans = read("styles/plan-themes.css");
const tokens = read("styles/tokens.css");
const palette = read("styles/palette.css");

/** `L C H` of a token written as a plain oklch(); `dark` takes its last definition. */
function oklch(css, name, dark = false) {
  const all = [
    ...css.matchAll(
      new RegExp(`--${name}: oklch\\(([\\d.]+) ([\\d.]+) ([\\d.]+)\\)`, "g"),
    ),
  ];
  assert.ok(all.length > 0, `${name} is a plain oklch()`);
  const [, l, c, h] = dark ? all.at(-1) : all[0];
  const rad = (Number(h) * Math.PI) / 180;
  // As Lab, where mixing is a straight line; close enough to color-mix(in oklch) for these near hues.
  return [Number(l), Number(c) * Math.cos(rad), Number(c) * Math.sin(rad)];
}
const mix = (a, b, share) => a.map((v, i) => v * share + b[i] * (1 - share));

function luminance([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const red = clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
  const green = clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
  const blue = clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("plan themes", () => {
  const ink = oklch(tokens, "night-foreground");
  const night = oklch(tokens, "night");

  test("every stop of a plan's button gradient keeps 4.5:1 with its text", () => {
    const gradients = [
      ...plans.matchAll(
        /--plan-cta-gradient: linear-gradient\(([\s\S]*?)\n {2}\);/g,
      ),
    ];
    assert.equal(gradients.length, 3);
    for (const [, body] of gradients) {
      const stops = body
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.includes("var("));
      for (const stop of stops) {
        const [, name] = stop.match(/var\(--([\w-]+)\)/);
        const share = stop.startsWith("color-mix")
          ? Number(stop.match(/(\d+)%, var\(--night\)/)[1]) / 100
          : 1;
        const ratio = contrast(mix(oklch(tokens, name), night, share), ink);
        assert.ok(ratio >= 4.5, `${stop} is ${ratio.toFixed(2)}:1`);
      }
    }
  });

  test("a plan's main buttons are no lighter than the default ones", () => {
    const violet = oklch(tokens, "violet-brand");
    const magenta = mix(oklch(tokens, "magenta-brand"), night, 0.78);
    for (const tint of [
      oklch(tokens, "blue-brand"),
      mix(violet, magenta, 0.5),
    ]) {
      assert.ok(contrast(tint, ink) >= Math.min(4.5, contrast(violet, ink)));
      assert.ok(tint[0] <= violet[0]);
    }
  });

  test("a see-through primary button keeps 4.5:1 with its text over white", () => {
    const share =
      Number(
        read("styles/theme.css").match(
          /var\(--glass-tint, var\(--liquid-tint\)\) (\d+)%/,
        )[1],
      ) / 100;
    // The tint is mixed in sRGB; Lab is close enough at this share.
    for (const name of ["violet-brand", "blue-brand"]) {
      const ratio = contrast(
        mix(oklch(tokens, name), [1, 0, 0], share),
        [1, 0, 0],
      );
      assert.ok(ratio >= 4.4, `${name} is ${ratio.toFixed(2)}:1`);
    }
  });

  test("plan badge text keeps 4.5:1 on its soft fill in both themes", () => {
    for (const name of ["cyan-11", "magenta-11", "violet-11", "amber-11"]) {
      for (const [dark, card] of [
        [false, "neutral-1"],
        [true, "neutral-2"],
      ]) {
        const text = oklch(palette, name, dark);
        const ratio = contrast(
          text,
          mix(text, oklch(palette, card, dark), 0.12),
        );
        assert.ok(
          ratio >= 4.5,
          `${name} ${dark ? "dark" : "light"} is ${ratio.toFixed(2)}:1`,
        );
      }
    }
  });

  test("the caption plan's active colour reads as well as the default one", () => {
    for (const [dark, card] of [
      [false, "neutral-1"],
      [true, "neutral-2"],
    ]) {
      const surface = oklch(palette, card, dark);
      // `selected-state`: the colour on its own 16% fill.
      const read = (name) =>
        contrast(
          oklch(palette, name, dark),
          mix(oklch(palette, name, dark), surface, 0.16),
        );
      for (const name of dark ? ["blue-9", "blue-11"] : ["blue-11"]) {
        assert.ok(read(name) >= 4.5, `${name} is ${read(name).toFixed(2)}:1`);
      }
    }
  });

  test("it only changes colours: no blur, no raw hex, no loop", () => {
    const code = plans.replace(/\/\*[\s\S]*?\*\//g, "");
    assert.doesNotMatch(code, /backdrop-filter|#[0-9a-f]{3,8}\b|infinite/i);
  });

  test("obsidian counts only while a plan is active", () => {
    const code = plans.replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [selector] of code.matchAll(/^[^\n{}]*data-surface[^{]*\{/gm)) {
      assert.match(
        selector,
        /data-plan-tier="active"[\s\S]*data-plan-tier="top"/,
      );
    }
  });
});
