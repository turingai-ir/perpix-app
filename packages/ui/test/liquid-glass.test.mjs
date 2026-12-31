import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, test } from "vite-plus/test";
import { buttonVariants } from "../src/components/button.tsx";
import { sheetVariants } from "../src/components/sheet.tsx";

/* The Liquid Glass rules of the perpix-ui-kit skill (section 1) that a file can prove. */
const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => fs.readFileSync(path.resolve(here, "..", rel), "utf8");
const theme = read("src/styles/theme.css");
const tokens = read("src/styles/tokens.css");
const palette = read("src/styles/palette.css");

/** Body of an `@utility <name> { ... }` block. */
function utility(name) {
  const start = theme.indexOf(`@utility ${name} {`);
  assert.ok(start >= 0, `@utility ${name} exists`);
  let depth = 0;
  for (let i = theme.indexOf("{", start); i < theme.length; i++) {
    if (theme[i] === "{") depth++;
    if (theme[i] === "}" && --depth === 0)
      return theme.slice(start, i + 1).replace(/\/\*[\s\S]*?\*\//g, "");
  }
  throw new Error("unbalanced");
}

describe("content is not glass (R2)", () => {
  test("glass-flat has no blur and no specular shine", () => {
    assert.doesNotMatch(utility("glass-flat"), /backdrop-filter|--glass-shine/);
  });

  test("fields, accordions, tables, alerts and tab arrows never use the blurring glass", () => {
    for (const name of [
      "input",
      "textarea",
      "select",
      "accordion",
      "table",
      "alert",
      "tabs",
    ]) {
      const source = read(`src/components/${name}.tsx`);
      const classes = [...source.matchAll(/"([^"\n]*)"/g)].map(([, value]) =>
        value.split(/\s+/),
      );
      const blurred = classes.filter(
        (list) => list.includes("glass") && list.length > 1,
      );
      assert.deepEqual(blurred, [], `${name}.tsx uses the glass utility`);
    }
  });
});

describe("no glass on glass (R3)", () => {
  test("glass inside a glass surface drops its blur", () => {
    const body = utility("glass");
    const nested = body.slice(body.indexOf(":where("));
    for (const slot of [
      "card",
      "alert",
      "sheet-content",
      "dialog-content",
      "popover-content",
      "dropdown-menu-content",
      "toolbar",
      "bottom-navigation",
    ]) {
      assert.ok(nested.includes(`data-slot="${slot}"`), slot);
    }
    assert.match(nested, /data-glass/);
    assert.match(nested, /backdrop-filter: none/);
  });

  test("overlays use the thick material and override no fill by hand", () => {
    for (const name of [
      "sheet",
      "dialog",
      "alert-dialog",
      "popover",
      "dropdown-menu",
      "select",
    ]) {
      const source = read(`src/components/${name}.tsx`);
      assert.match(source, /glass-thick/, name);
      assert.doesNotMatch(
        source,
        /\[--(liquid-fill|glass-surface):color-mix/,
        name,
      );
    }
  });
});

describe("shape and state (R6, R9, R10)", () => {
  test("a button is a capsule unless it says otherwise", () => {
    assert.match(buttonVariants(), /rounded-full/);
    assert.match(buttonVariants({ shape: "rounded" }), /rounded-control/);
  });

  test("a pressed button shows the selected state, not a tint", () => {
    for (const variant of ["glass", "outline", "subtle", "ghost", "plain"]) {
      assert.match(
        buttonVariants({ variant }),
        /aria-pressed:selected-state/,
        variant,
      );
    }
    assert.match(utility("selected-state"), /inset 0 0 0 2px var\(--primary\)/);
  });

  test("panels are 28px round", () => {
    assert.match(theme, /--radius-panel: calc\(var\(--radius\) \+ 1rem\);/);
  });
});

describe("sheet detents (R11)", () => {
  const partial = sheetVariants({ side: "bottom", detent: "partial" });
  const full = sheetVariants({ side: "bottom", detent: "full" });

  test("a partial sheet is inset, above the keyboard and the safe area", () => {
    assert.match(partial, /inset-x-\[max\(/);
    assert.match(
      partial,
      /bottom-\[calc\(var\(--kb-inset,0px\)\+max\(env\(safe-area-inset-bottom/,
    );
    assert.match(partial, /rounded-panel/);
  });

  test("a full sheet meets the edges, is nearly solid and blurs nothing", () => {
    assert.match(full, /inset-x-0/);
    assert.match(full, /bg-\(--liquid-fill-full\)/);
    assert.match(full, /backdrop-filter-none!/);
  });

  test("a side sheet has no detent classes", () => {
    assert.doesNotMatch(
      sheetVariants({ side: "inline-end", detent: "full" }),
      /liquid-fill-full/,
    );
  });
});

describe("no-blur tiers (R15)", () => {
  test("glass-thick inherits the glass fallbacks and a nearly solid lite fill", () => {
    assert.match(utility("glass-thick"), /@apply glass;/);
    assert.match(
      utility("glass-thick"),
      /--glass-surface: var\(--glass-surface-strong\)/,
    );
    assert.match(tokens, /--glass-surface-strong: var\(--popover\);/);
  });

  test("an outline button has a visible edge and no blur, also on a card", () => {
    const body = utility("glass-outline");
    assert.doesNotMatch(body, /backdrop-filter/);
    assert.match(body, /border: 1px solid var\(--outline-edge\)/);
  });

  test("clear glass never blurs and turns solid for reduced transparency", () => {
    const body = utility("glass-clear");
    assert.doesNotMatch(body, /backdrop-filter:/);
    assert.match(
      body,
      /prefers-reduced-transparency[\s\S]*background-color: var\(--night\)/,
    );
  });
});

/** The declarations of the light (`:root, .dark`) and the dark (`.dark`) block of tokens.css. */
function block(selector) {
  const start = tokens.lastIndexOf(`\n${selector} {`);
  assert.ok(start >= 0, selector);
  return tokens
    .slice(start, tokens.indexOf("\n}", start))
    .replace(/\/\*[\s\S]*?\*\//g, "");
}
const light = block(":root,\n.dark");
const dark = block(".dark");
const value = (css, name) =>
  css.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].replace(/\s+/g, " ");

test("the token table of the kit skill matches tokens.css", () => {
  const skill = read("../../.agents/skills/perpix-ui-kit/SKILL.md");
  const rows = [
    ...skill.matchAll(/^\| `(--[\w-]+)` \| `([^`]+)` \| `([^`]+)` \|$/gm),
  ];
  assert.ok(rows.length >= 10, "the table is there");
  for (const [, name, inLight, inDark] of rows) {
    assert.ok(
      value(light, name)?.includes(inLight),
      `${name} light is ${value(light, name)}`,
    );
    const actual = value(dark, name) ?? value(light, name);
    assert.ok(actual.includes(inDark), `${name} dark is ${actual}`);
  }
});

/* Contrast by compositing in sRGB over the worst backdrop. Blur and saturation are left out. */
function srgb([L, C, h]) {
  const a = C * Math.cos((h * Math.PI) / 180);
  const b = C * Math.sin((h * Math.PI) / 180);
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
/** A palette step written as oklch(); `dark` takes the ramp's `.dark` value. */
function step(name, isDark) {
  const all = [
    ...palette.matchAll(
      new RegExp(`--${name}: oklch\\(([\\d.]+) ([\\d.]+) ([\\d.]+)\\)`, "g"),
    ),
  ];
  assert.ok(all.length > 0, name);
  return srgb((isDark ? all.at(-1) : all[0]).slice(1).map(Number));
}
const share = (css, name) => Number(value(css, name).match(/(\d+)%/)[1]) / 100;

describe("text on glass keeps 4.5:1 over the worst backdrop", () => {
  const themes = [
    {
      name: "light",
      css: light,
      isDark: false,
      backdrop: [0, 0, 0],
      card: step("neutral-1", false),
      popover: step("neutral-1", false),
    },
    {
      name: "dark",
      css: dark,
      isDark: true,
      backdrop: [1, 1, 1],
      card: step("neutral-2", true),
      popover: step("neutral-3", true),
    },
    {
      name: "obsidian",
      css: dark,
      isDark: true,
      backdrop: [1, 1, 1],
      card: srgb([0.165, 0.005, 285]),
      popover: srgb([0.2, 0.006, 285]),
    },
  ];
  for (const { name, css, isDark, backdrop, card, popover } of themes) {
    test(name, () => {
      const ink = step("neutral-12", isDark);
      for (const [fill, base] of [
        ["--liquid-fill", card],
        ["--liquid-fill-thick", popover],
      ]) {
        const surface = mix(base, backdrop, share(css, fill));
        assert.ok(contrast(ink, surface) >= 4.5, `${fill} text`);
        assert.ok(
          contrast(mix(ink, surface, 0.8), surface) >= 4.5,
          `${fill} secondary text`,
        );
      }
      const thick = mix(popover, backdrop, share(css, "--liquid-fill-thick"));
      assert.ok(
        contrast(step("violet-11", isDark), thick) >= 4.5,
        "coloured text on thick glass",
      );
    });
  }
});
