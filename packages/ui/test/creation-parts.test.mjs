import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, test } from "vite-plus/test";
import { ChoiceTile, ChoiceTileGroup } from "../src/components/choice-tile.tsx";
import { EmptyState } from "../src/components/empty-state.tsx";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "../src/components/field.tsx";
import { MediaFrame, MediaFrameActions } from "../src/components/media-frame.tsx";
import { UploadItem, UploadTile } from "../src/components/upload-tile.tsx";

const render = (...args) => renderToStaticMarkup(h(...args));
const tag = (html, slot) =>
  html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0];
const count = (html, slot) => html.split(`data-slot="${slot}"`).length - 1;

describe("ChoiceTile", () => {
  const group = (props = {}) =>
    render(
      ChoiceTileGroup,
      { "aria-label": "Ratio", value: "9:16" },
      h(ChoiceTile, { value: "9:16", label: "9:16", description: "Reels" }),
      h(ChoiceTile, { value: "16:9", label: "16:9", ...props }),
    );

  test("is a named radio group with one checked radio", () => {
    const html = group();
    assert.match(tag(html, "choice-tile-group"), /role="radiogroup"/);
    assert.match(tag(html, "choice-tile-group"), /aria-label="Ratio"/);
    assert.equal(html.match(/aria-checked="true"/g).length, 1);
    assert.equal(html.match(/role="radio"/g).length, 2);
  });

  test("shows the chosen state with a mark, not only with colour", () => {
    assert.equal(count(group(), "choice-tile-indicator"), 1);
  });

  test("a locked choice says why and can still be chosen", () => {
    const html = group({ lockedLabel: "Needs a plan" });
    assert.ok(html.includes("Needs a plan"));
    assert.doesNotMatch(html, / data-disabled=""/);
  });
});

describe("MediaFrame", () => {
  test("keeps the space of the media before it arrives", () => {
    const html = render(MediaFrame, { ratio: 9 / 16, status: "loading" });
    assert.match(tag(html, "media-frame"), /aspect-ratio:0\.5625/);
    assert.match(tag(html, "media-frame"), /aria-busy="true"/);
    assert.equal(count(html, "media-frame-skeleton"), 1);
  });

  test("shows no skeleton once ready and carries its actions", () => {
    const html = render(
      MediaFrame,
      { ratio: 1, selected: true },
      h("img", { alt: "Result", src: "a.png" }),
      h(MediaFrameActions, { side: "top" }, h("button", null, "Compare")),
    );
    assert.equal(count(html, "media-frame-skeleton"), 0);
    assert.match(tag(html, "media-frame"), /data-selected=""/);
    assert.match(tag(html, "media-frame-actions"), /data-side="top"/);
  });
});

describe("UploadTile and UploadItem", () => {
  test("the icon size keeps its name for screen readers", () => {
    const html = render(UploadTile, { label: "Add image", size: "icon" });
    assert.match(tag(html, "upload-tile"), /aria-label="Add image"/);
    assert.ok(!html.includes(">Add image<"));
  });

  test("a failed file says so and offers a retry and a way out", () => {
    const html = render(UploadItem, {
      status: "error",
      statusLabel: "Too large",
      onRetry: () => {},
      retryLabel: "Try again",
      onRemove: () => {},
      removeLabel: "Remove",
    });
    assert.match(html, /role="status"[^>]*>Too large/);
    assert.ok(html.includes("Try again"));
    assert.match(html, /aria-label="Remove"/);
  });

  test("a ready file shows neither progress nor error", () => {
    const html = render(UploadItem, { statusLabel: "Uploading" });
    assert.ok(!html.includes("Uploading"));
  });
});

describe("EmptyState", () => {
  test("renders only the parts it was given", () => {
    const bare = render(EmptyState, { title: "Nothing here" });
    assert.equal(count(bare, "icon-well"), 0);
    assert.equal(count(bare, "empty-state-description"), 0);
    assert.equal(count(bare, "empty-state-action"), 0);
    const full = render(EmptyState, {
      title: "Expired",
      description: "Files are kept for 30 days",
      icon: h("svg"),
      action: h("button", null, "Make again"),
    });
    assert.equal(count(full, "empty-state-action"), 1);
    assert.ok(full.includes("Files are kept for 30 days"));
  });
});

describe("Field", () => {
  test("shows an error only when there is one", () => {
    const field = (error) =>
      render(
        Field,
        { invalid: Boolean(error) },
        h(FieldLabel, null, "Seed"),
        h(FieldDescription, null, "Any whole number"),
        h(FieldError, null, error),
      );
    assert.equal(count(field(undefined), "field-error"), 0);
    const html = field("Must be a number");
    assert.match(tag(html, "field-error"), /role="alert"/);
    assert.match(tag(html, "field-label"), / data-invalid=""/);
    assert.match(tag(html, "field-label"), /^<label/);
  });
});
