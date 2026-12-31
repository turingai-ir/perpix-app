import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "vite-plus/test";

const read = (file) =>
  fs.readFileSync(path.resolve(import.meta.dirname, "../src", file), "utf8");

describe("kit regressions", () => {
  test("the close button leads in sheets, dialogs and popovers (R13)", () => {
    for (const file of ["sheet", "dialog", "popover"]) {
      const code = read(`components/${file}.tsx`);
      assert.match(code, /absolute start-[34]/, file);
      assert.doesNotMatch(code, /absolute end-[34]/, file);
    }
  });

  test("a select field error is tied to the combobox", () => {
    const trigger = read("components/_select/select-field-trigger.tsx");
    assert.equal(trigger.match(/aria-describedby=\{describedBy\}/g)?.length, 2);
  });

  test("a segmented chart lists and hides slices", () => {
    const chart = read("components/chart.tsx");
    assert.match(chart, /derivedLegendItems: isSegmented \? sliceItems/);
  });

  test("a pinned table column is not faded", () => {
    assert.match(read("hooks/use-scroll-edge-fade.ts"), /data-sticky=start/);
    assert.match(read("components/table.tsx"), /data-sticky=\{sticky\}/);
  });
});
