import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, test } from "vite-plus/test";
import { Chip, ChipGroup } from "../src/components/chip.tsx";

const buttons = (html) => html.match(/<button[^>]*>/g) ?? [];

describe("Chip selected state", () => {
  for (const variant of ["glass", "flat", "solid", "outline"]) {
    test(`a selected ${variant} chip in a group looks different from an unselected one`, () => {
      const html = renderToStaticMarkup(
        h(
          ChipGroup,
          { type: "single", value: "b" },
          h(Chip, { value: "a", variant }, "A"),
          h(Chip, { value: "b", variant }, "B"),
        ),
      );
      const [first, second] = buttons(html);
      assert.match(second, /data-selected="true"/);
      assert.doesNotMatch(first, /data-selected/);
      const classes = (tag) => tag.match(/class="([^"]*)"/)[1];
      assert.notEqual(classes(first), classes(second));
    });
  }

  test("a selected glass chip shows the selected state and an unselected one does not", () => {
    const html =
      renderToStaticMarkup(
        h(Chip, { selected: true, variant: "glass" }, "on"),
      ) +
      renderToStaticMarkup(
        h(Chip, { selected: false, onSelectedChange() {} }, "off"),
      );
    const [on, off] = buttons(html);
    assert.match(on, /selected-state/);
    assert.doesNotMatch(off, /selected-state/);
  });

  test("a chip that can be deleted keeps its selected look", () => {
    const html = renderToStaticMarkup(
      h(Chip, { selected: true, onDelete() {} }, "tag"),
    );
    assert.match(html, /selected-state/);
  });

  // A chip carrying both `glass` and `selected-state` would depend on stylesheet order: a selected chip
  // must swap one for the other.
  for (const [variant, plain] of [
    ["glass", "glass"],
    ["flat", "glass-flat"],
  ]) {
    test(`a selected ${variant} chip drops the plain ${plain} surface for the selected state`, () => {
      const tokens = (selected) =>
        renderToStaticMarkup(h(Chip, { variant, selected }, "x"))
          .match(/class="([^"]*)"/)[1]
          .split(/\s+/);
      assert.ok(tokens(false).includes(plain));
      assert.ok(!tokens(false).includes("selected-state"));
      assert.ok(tokens(true).includes("selected-state"));
      assert.ok(!tokens(true).includes(plain));
    });
  }
});
