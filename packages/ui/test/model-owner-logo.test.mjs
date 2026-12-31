import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, test } from "vite-plus/test";
import { ModelOwnerLogo } from "../src/components/model-owner-logo.tsx";

const render = (props) => renderToStaticMarkup(h(ModelOwnerLogo, props));
const assets = new URL("../src/assets/model-owners/", import.meta.url);

describe("ModelOwnerLogo", () => {
  test("draws a single-colour mark in the text colour and a coloured one as it is", () => {
    assert.match(render({ owner: "OPEN_AI" }), /bg-current/);
    assert.match(render({ owner: "GOOGLE" }), /<img[^>]*alt=""/);
  });

  test("falls back to the given picture, then to the given icon", () => {
    const fallback = h("i", null, "icon");
    const picture = render({ owner: "NEW", fallbackSrc: "/new.png", fallback });
    assert.match(picture, /src="\/new\.png"/);
    assert.match(render({ owner: "NEW", fallback }), /<i>icon<\/i>/);
  });

  test("is decoration, and only moves on arrival when asked", () => {
    const html = render({ owner: "OPEN_AI" });
    assert.match(html, /aria-hidden="true"/);
    assert.doesNotMatch(html, / animate-mark-turn/);
    assert.match(
      render({ owner: "OPEN_AI", animateArrival: true }),
      / animate-mark-turn/,
    );
  });

  test("the files are plain vectors", () => {
    for (const name of readdirSync(assets).filter((n) => n.endsWith(".svg"))) {
      const svg = readFileSync(new URL(name, assets), "utf8");
      assert.match(svg, /^<svg[^>]*viewBox=/, name);
      assert.doesNotMatch(
        svg,
        /<image|<script|https?:\/\/(?!www\.w3\.org)/,
        name,
      );
      assert.ok(svg.length < 14_000, `${name} is too large`);
    }
  });
});
