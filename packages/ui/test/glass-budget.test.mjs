import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, test } from "vite-plus/test";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(here, "../src");
const read = (rel) => fs.readFileSync(path.join(src, rel), "utf8");
const theme = read("styles/theme.css");

const sourceFiles = (dir) =>
  fs.readdirSync(path.join(src, dir)).filter((f) => /\.(tsx|ts)$/.test(f)).map((f) => `${dir}/${f}`);

describe("glass performance budget", () => {
  test("blur is declared only by the glass utilities in theme.css", () => {
    for (const file of [...sourceFiles("components"), ...sourceFiles("hooks")]) {
      const text = read(file).replace(/backdrop-filter-none/g, "");
      const code = text.replace(/\/\*[\s\S]*?\*\//g, "");
      assert.ok(!/backdrop-blur|backdrop-filter/.test(code), `${file} must not declare backdrop-filter; use glass utilities`);
    }
  });

  test("Button, Badge and Chip never blur (they sit in lists and cards)", () => {
    for (const file of ["components/button.tsx", "components/badge.tsx", "components/chip.tsx"]) {
      assert.ok(read(file).includes("backdrop-filter-none!"), `${file} base class must include backdrop-filter-none!`);
    }
  });

  test("Card and Table default to a non-blurred surface", () => {
    assert.match(read("components/card.tsx"), /variant: "flat"/);
    assert.match(read("components/table.tsx"), /defaultVariants: \{\s*variant: "default"/);
  });

  test("looping keyframes only touch transform and opacity", () => {
    const names = [...theme.matchAll(/--animate-[\w-]+:\s*([\w-]+)\s[^;]*infinite/g)].map((m) => m[1]);
    assert.ok(names.length > 0);
    for (const name of names) {
      const start = theme.indexOf(`@keyframes ${name} {`);
      assert.ok(start >= 0, `keyframes ${name} not found`);
      let depth = 0;
      let end = theme.indexOf("{", start);
      for (; end < theme.length; end += 1) {
        if (theme[end] === "{") depth += 1;
        if (theme[end] === "}" && --depth === 0) break;
      }
      const body = theme.slice(start, end);
      const props = [...body.matchAll(/^\s+([a-z-]+):/gm)].map((m) => m[1]);
      const bad = props.filter((p) => !["transform", "opacity", "translate", "scale", "rotate"].includes(p));
      assert.deepEqual(bad, [], `${name} animates layout/paint properties: ${bad.join(", ")}`);
    }
  });
});
