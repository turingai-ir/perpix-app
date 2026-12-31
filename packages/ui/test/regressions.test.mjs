import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "vite-plus/test";
import { cn } from "../src/lib/utils.ts";

const read = (file) =>
  fs.readFileSync(path.resolve(import.meta.dirname, "../src", file), "utf8");

describe("kit regressions", () => {
  test("a link keeps its variant colour at the default size", () => {
    assert.doesNotMatch(read("components/link.tsx"), /inherit: "text-inherit"/);
    assert.match(cn("text-primary", ""), /text-primary/);
  });

  test("select field dropdown opens above dialogs", () => {
    assert.match(
      read("components/_select/select-field-dropdown.tsx"),
      /className="z-70"/,
    );
  });

  test("glass alert keeps its fill", () => {
    assert.doesNotMatch(read("components/alert.tsx"), /bg-transparent shadow/);
  });

  test("glass menus keep the lit edge: no shadow class replaces it", () => {
    for (const file of ["dropdown-menu", "select", "bottom-navigation"]) {
      assert.doesNotMatch(
        read(`components/${file}.tsx`),
        /glass(-thick)?( p-1)? shadow-(modal|overlay)/,
        file,
      );
    }
  });

  test("captions are 12px on touch screens", () => {
    assert.match(
      read("styles/theme.css"),
      /@media \(pointer: coarse\) \{\s*:root \{\s*--text-caption: 0\.75rem;/,
    );
  });
});
