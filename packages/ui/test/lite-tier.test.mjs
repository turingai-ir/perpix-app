import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, test } from "vite-plus/test";

const here = path.dirname(fileURLToPath(import.meta.url));
const theme = fs.readFileSync(
  path.resolve(here, "../src/styles/theme.css"),
  "utf8",
);

/** Body of an `@utility <name> { ... }` block (top-level braces matched). */
function utility(name) {
  const start = theme.indexOf(`@utility ${name} {`);
  assert.ok(start >= 0, `@utility ${name} exists`);
  let depth = 0;
  for (let i = theme.indexOf("{", start); i < theme.length; i++) {
    if (theme[i] === "{") depth++;
    if (theme[i] === "}" && --depth === 0) return theme.slice(start, i + 1);
  }
  throw new Error("unbalanced");
}

describe("lite visual tier", () => {
  test('glass drops its blur under <html data-fx="lite">', () => {
    assert.match(utility("glass"), /\[data-fx="lite"\] &/);
  });

  test("glass-subtle is content material and never blurs", () => {
    assert.doesNotMatch(utility("glass-subtle"), /backdrop-filter/);
  });

  test("the fluid backdrop falls back to the still mesh in the lite tier", () => {
    const hook = fs.readFileSync(
      path.resolve(here, "../src/hooks/use-fluid-backdrop.ts"),
      "utf8",
    );
    assert.match(hook, /dataset\.fx === "lite"/);
  });
});

test("lite tier stops decorative looping animations but keeps spinners", () => {
  const rule = theme.slice(theme.search(/\[data-fx="lite"\]\s+\*:not\(/));
  assert.match(rule, /animation-iteration-count: 1 !important/);
  assert.match(rule, /\.animate-spin/);
});
