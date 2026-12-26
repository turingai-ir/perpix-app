import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fileURLToPath } from "node:url";
import { describe, test } from "vite-plus/test";
import {
  ResponsivePicker,
  ResponsivePickerBody,
  ResponsivePickerClose,
  ResponsivePickerContent,
  ResponsivePickerDescription,
  ResponsivePickerFooter,
  ResponsivePickerHeader,
  ResponsivePickerTitle,
  ResponsivePickerTrigger,
} from "../src/components/responsive-picker.tsx";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const componentPath = path.resolve(
  __dirname,
  "../src/components/responsive-picker.tsx",
);
const source = fs.readFileSync(componentPath, "utf8");

const attribute = (html, slot, name) =>
  html
    .match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0]
    ?.match(new RegExp(` ${name}="([^"]*)"`))?.[1];

describe("ResponsivePicker", () => {
  test("exports the full compound component API", () => {
    for (const part of [
      ResponsivePicker,
      ResponsivePickerTrigger,
      ResponsivePickerContent,
      ResponsivePickerHeader,
      ResponsivePickerTitle,
      ResponsivePickerDescription,
      ResponsivePickerBody,
      ResponsivePickerFooter,
      ResponsivePickerClose,
    ]) {
      assert.equal(typeof part, "function");
    }
  });

  test("renders trigger with responsive-picker data-slot and dialog semantics", () => {
    const html = renderToStaticMarkup(
      h(
        ResponsivePicker,
        null,
        h(ResponsivePickerTrigger, null, "Open picker"),
        h(
          ResponsivePickerContent,
          { closeLabel: "Close" },
          h(
            ResponsivePickerHeader,
            null,
            h(ResponsivePickerTitle, null, "Title"),
            h(ResponsivePickerDescription, null, "Description"),
          ),
          h(ResponsivePickerBody, null, "Body"),
          h(
            ResponsivePickerFooter,
            null,
            h(ResponsivePickerClose, null, "Cancel"),
          ),
        ),
      ),
    );

    assert.equal(
      attribute(html, "responsive-picker-trigger", "data-slot"),
      "responsive-picker-trigger",
    );
    assert.equal(
      attribute(html, "responsive-picker-trigger", "aria-expanded"),
      "false",
    );
    assert.equal(
      attribute(html, "responsive-picker-trigger", "aria-haspopup"),
      "dialog",
    );
  });

  test("renders cleanly with controlled props forwarded to both Sheet and Popover", () => {
    const html = renderToStaticMarkup(
      h(
        ResponsivePicker,
        { open: true, onOpenChange: () => {} },
        h(ResponsivePickerTrigger, null, "Open picker"),
      ),
    );

    assert.equal(
      attribute(html, "responsive-picker-trigger", "data-slot"),
      "responsive-picker-trigger",
    );
    assert.equal(
      attribute(html, "responsive-picker-trigger", "aria-haspopup"),
      "dialog",
    );
    // Base UI links trigger aria-expanded after mount in client effects.
    assert.equal(
      attribute(html, "responsive-picker-trigger", "aria-expanded"),
      "false",
    );
    assert.ok(source.includes("open={open}"));
    assert.ok(source.includes("defaultOpen={defaultOpen}"));
    assert.ok(source.includes("onOpenChange={onOpenChange}"));
    assert.ok(source.includes("onOpenChangeComplete={onOpenChangeComplete}"));
    assert.ok(source.includes("modal={modal}"));
  });

  test("throws when a compound part is rendered outside ResponsivePicker", () => {
    assert.throws(() =>
      renderToStaticMarkup(h(ResponsivePickerTrigger, null, "Orphan")),
    );
  });

  test("uses React 19 use() and useSyncExternalStore on (min-width: 48rem)", () => {
    assert.ok(source.includes("useSyncExternalStore("));
    assert.ok(source.includes('"(min-width: 48rem)"'));
    assert.ok(source.includes("use(ResponsivePickerContext)"));
    assert.ok(!source.includes("useContext"));
  });

  test("composes bottom partial Sheet and desktop Popover with consistent data-slot hooks", () => {
    assert.ok(source.includes('side="bottom"'));
    assert.ok(source.includes("detent={detent}"));
    assert.ok(source.includes('detent = "partial"'));
    assert.ok(source.includes('variant = "glass"'));
    assert.ok(source.includes("rounded-overlay"));

    for (const slot of [
      "responsive-picker-trigger",
      "responsive-picker-content",
      "responsive-picker-header",
      "responsive-picker-title",
      "responsive-picker-description",
      "responsive-picker-body",
      "responsive-picker-footer",
      "responsive-picker-close",
    ]) {
      assert.ok(
        source.includes(`data-slot="${slot}"`),
        `Expected data-slot="${slot}" in responsive-picker.tsx`,
      );
    }
  });

  test("follows PerPix styling, RTL, and type-safety rules", () => {
    assert.ok(!/\bany\b/.test(source), "must not use any");
    assert.ok(!/text-\[\d+px\]/.test(source), "must not use text-[..px]");
    assert.ok(!/rounded-\[/.test(source), "must not use rounded-[..]");
    assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(source), "must not use hex colors");
    assert.ok(!/rgb\(/.test(source), "must not use rgb()");
    assert.ok(!source.includes("transition-all"), "must not use transition-all");
    assert.ok(
      !source.includes("backdrop-filter"),
      "must not declare backdrop-filter",
    );
    assert.ok(
      !/\b(pl-\d|pr-\d|ml-\d|mr-\d)\b/.test(source),
      "must use logical spacing instead of physical pl/pr/ml/mr",
    );
    assert.ok(
      !/\b(p|px|py|ps|pe|m|mx|my|ms|me|gap|size|w|h)-\d+\.\d+\b/.test(source),
      "must not use fractional spacing steps",
    );
  });
});
