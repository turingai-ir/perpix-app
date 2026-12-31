import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, test } from "vite-plus/test";
import { Tabs, TabsList, TabsTrigger } from "../src/components/tabs.tsx";

function render({ list = {}, root = {}, trigger = {} } = {}) {
  return renderToStaticMarkup(
    h(
      Tabs,
      { defaultValue: "a", ...root },
      h(
        TabsList,
        list,
        h(TabsTrigger, { value: "a", ...trigger }, "الف"),
        h(TabsTrigger, { value: "b" }, "ب"),
      ),
    ),
  );
}

function listTag(html) {
  const match = html.match(/<div[^>]*data-slot="tabs-list"[^>]*>/);
  assert.ok(match, "tabs-list must render");
  return match[0];
}

function triggerTag(html) {
  const match = html.match(/<button[^>]*data-slot="tabs-trigger"[^>]*>/);
  assert.ok(match, "tabs-trigger must render");
  return match[0];
}

describe("Tabs variants", () => {
  for (const variant of [
    "glass",
    "subtle",
    "flat",
    "ghost",
    "outline",
    "tinted",
    "underline",
    "segmented",
  ]) {
    test(`${variant} marks the list and triggers with its variant`, () => {
      const html = render({ list: { variant } });
      assert.match(listTag(html), new RegExp(`data-variant="${variant}"`));
      assert.match(triggerTag(html), new RegExp(`data-variant="${variant}"`));
    });
  }

  test("ghost list has no glass surface", () => {
    assert.doesNotMatch(
      listTag(render({ list: { variant: "ghost" } })),
      /glass/,
    );
  });

  test("underline list is a bottom-bordered, square row", () => {
    const tag = listTag(render({ list: { variant: "underline" } }));
    assert.match(tag, /border-b/);
    assert.match(tag, /rounded-none/);
  });

  test("segmented list fills its container and triggers share the width", () => {
    const html = render({ list: { variant: "segmented" } });
    assert.match(listTag(html), /w-full/);
    assert.match(triggerTag(html), /flex-1/);
  });

  test("unknown sizes fall back to md; sizes reach the triggers", () => {
    assert.match(triggerTag(render()), /data-size="md"/);
    assert.match(
      triggerTag(render({ list: { size: "sm" } })),
      /data-size="sm"/,
    );
    assert.match(
      triggerTag(render({ list: { size: "lg" } })),
      /data-size="lg"/,
    );
  });
});

describe("Tabs orientation", () => {
  test("vertical root renders a column list", () => {
    const tag = listTag(render({ root: { orientation: "vertical" } }));
    assert.match(tag, /data-orientation="vertical"/);
    assert.match(tag, /flex-col/);
  });
});

describe("Tabs trigger slots", () => {
  test("badge renders after the label", () => {
    const html = render({ trigger: { badge: "۳" } });
    assert.match(html, /الف<span[^>]*data-slot="tabs-badge"[^>]*>۳<\/span>/);
  });

  test("no badge element without a badge", () => {
    assert.doesNotMatch(render(), /tabs-badge/);
  });
});
