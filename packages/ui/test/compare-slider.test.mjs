import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fileURLToPath } from "node:url";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { describe, test } from "vite-plus/test";
import { CompareSlider } from "../src/components/compare-slider.tsx";

const here = path.dirname(fileURLToPath(import.meta.url));
const componentPath = path.resolve(
  here,
  "../src/components/compare-slider.tsx",
);

const attribute = (html, slot, name) =>
  html
    .match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0]
    .match(new RegExp(` ${name}="([^"]*)"`))?.[1];

const baseProps = {
  beforeSrc: "data:image/svg+xml,<svg/>",
  afterSrc: "data:image/svg+xml,<svg/>",
  beforeAlt: "Before image",
  afterAlt: "After image",
  label: "Compare before and after",
};

describe("CompareSlider", () => {
  test("renders semantic images and accessible slider handle with default 50", () => {
    const html = renderToStaticMarkup(h(CompareSlider, baseProps));
    assert.equal(attribute(html, "compare-slider-before", "alt"), "Before image");
    assert.equal(attribute(html, "compare-slider-after", "alt"), "After image");
    assert.equal(attribute(html, "compare-slider-handle", "role"), "slider");
    assert.equal(attribute(html, "compare-slider-handle", "tabindex"), "0");
    assert.equal(
      attribute(html, "compare-slider-handle", "aria-label"),
      "Compare before and after",
    );
    assert.equal(attribute(html, "compare-slider-handle", "aria-valuemin"), "0");
    assert.equal(
      attribute(html, "compare-slider-handle", "aria-valuemax"),
      "100",
    );
    assert.equal(
      attribute(html, "compare-slider-handle", "aria-valuenow"),
      "50",
    );
  });

  test("clips the overlay respecting dir='ltr' and dir='rtl'", () => {
    const ltr = renderToStaticMarkup(
      h(CompareSlider, { ...baseProps, dir: "ltr", value: 30 }),
    );
    const rtl = renderToStaticMarkup(
      h(CompareSlider, { ...baseProps, dir: "rtl", value: 30 }),
    );
    assert.equal(
      attribute(ltr, "compare-slider-overlay", "style"),
      "clip-path:inset(0 70% 0 0)",
    );
    assert.equal(
      attribute(rtl, "compare-slider-overlay", "style"),
      "clip-path:inset(0 0 0 70%)",
    );
  });

  test("inherits RTL direction from DirectionProvider", () => {
    const html = renderToStaticMarkup(
      h(
        DirectionProvider,
        { direction: "rtl" },
        h(CompareSlider, { ...baseProps, value: 25 }),
      ),
    );
    assert.equal(
      attribute(html, "compare-slider-overlay", "style"),
      "clip-path:inset(0 0 0 75%)",
    );
    assert.equal(
      attribute(html, "compare-slider-handle", "style"),
      "inset-inline-start:25%",
    );
  });

  test("clamps out-of-range values between 0 and 100", () => {
    const low = renderToStaticMarkup(
      h(CompareSlider, { ...baseProps, dir: "ltr", value: -20 }),
    );
    const high = renderToStaticMarkup(
      h(CompareSlider, { ...baseProps, dir: "ltr", value: 140 }),
    );
    assert.equal(attribute(low, "compare-slider-handle", "aria-valuenow"), "0");
    assert.equal(
      attribute(high, "compare-slider-handle", "aria-valuenow"),
      "100",
    );
  });

  test("renders optional beforeLabel and afterLabel as glass-clear pills", () => {
    const withoutLabels = renderToStaticMarkup(h(CompareSlider, baseProps));
    assert.doesNotMatch(withoutLabels, /data-slot="compare-slider-before-label"/);
    assert.doesNotMatch(withoutLabels, /data-slot="compare-slider-after-label"/);

    const withLabels = renderToStaticMarkup(
      h(CompareSlider, {
        ...baseProps,
        beforeLabel: "Before",
        afterLabel: "After",
      }),
    );
    const beforeClass = attribute(
      withLabels,
      "compare-slider-before-label",
      "class",
    );
    const afterClass = attribute(
      withLabels,
      "compare-slider-after-label",
      "class",
    );
    assert.match(beforeClass, /\bglass-clear\b/);
    assert.match(beforeClass, /\brounded-full\b/);
    assert.match(afterClass, /\bglass-clear\b/);
    assert.match(afterClass, /\brounded-full\b/);
  });

  test("follows aspectClassName default and custom overrides", () => {
    const defaultAspect = renderToStaticMarkup(h(CompareSlider, baseProps));
    const customAspect = renderToStaticMarkup(
      h(CompareSlider, {
        ...baseProps,
        aspectClassName: "aspect-video",
        className: "max-w-sm",
      }),
    );
    assert.match(
      attribute(defaultAspect, "compare-slider", "class"),
      /\baspect-square\b/,
    );
    assert.match(
      attribute(customAspect, "compare-slider", "class"),
      /\baspect-video\b/,
    );
    assert.match(
      attribute(customAspect, "compare-slider", "class"),
      /\bmax-w-sm\b/,
    );
  });

  test("source follows PerPix UI kit rules", () => {
    const source = fs.readFileSync(componentPath, "utf8");
    const sanitized = source.replace(/backdrop-filter-none!/g, "");
    assert.doesNotMatch(sanitized, /backdrop-blur|backdrop-filter/);
    assert.doesNotMatch(source, /transition-all/);
    assert.doesNotMatch(source, /text-\[[^\]]*px\]/);
    assert.doesNotMatch(source, /rounded-\[/);
    assert.doesNotMatch(source, /#[0-9a-fA-F]{3,8}\b/);
    assert.doesNotMatch(source, /\brgb\(/);
    assert.doesNotMatch(source, /\bany\b/);
    assert.match(source, /focus-ring/);
    assert.match(source, /touch-none/);
    assert.match(source, /min-h-touch/);
    assert.match(source, /min-w-touch/);
    assert.match(source, /glass-clear/);
    assert.match(source, /MoveHorizontalIcon/);
  });
});
