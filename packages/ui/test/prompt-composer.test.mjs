import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fileURLToPath } from "node:url";
import { describe, test } from "vite-plus/test";
import {
  PromptComposer,
  PromptComposerActions,
  PromptComposerAttachments,
  PromptComposerInput,
  PromptComposerParams,
  PromptComposerSubmit,
} from "../src/components/prompt-composer.tsx";

const here = path.dirname(fileURLToPath(import.meta.url));
const source = fs.readFileSync(
  path.resolve(here, "../src/components/prompt-composer.tsx"),
  "utf8",
);

const tagFor = (html, slot) =>
  html.match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0] ?? "";

const attribute = (html, slot, name) =>
  tagFor(html, slot).match(new RegExp(` ${name}="([^"]*)"`, "i"))?.[1];

describe("PromptComposer", () => {
  test("renders glass root with data-glass by default and sets aria-busy when busy", () => {
    const idle = renderToStaticMarkup(
      h(PromptComposer, null, h(PromptComposerInput, { "aria-label": "Prompt" })),
    );
    const busy = renderToStaticMarkup(
      h(
        PromptComposer,
        { busy: true, variant: "flat" },
        h(PromptComposerInput, { "aria-label": "Prompt" }),
      ),
    );

    assert.equal(attribute(idle, "prompt-composer", "data-variant"), "glass");
    assert.ok(tagFor(idle, "prompt-composer").includes('data-glass=""'));
    assert.equal(attribute(idle, "prompt-composer", "aria-busy"), undefined);

    assert.equal(attribute(busy, "prompt-composer", "data-variant"), "flat");
    assert.ok(tagFor(busy, "prompt-composer").includes('data-glass=""'));
    assert.equal(attribute(busy, "prompt-composer", "aria-busy"), "true");
    assert.ok(tagFor(busy, "prompt-composer").includes('data-busy=""'));
  });

  test("supports rendering as a form element via Base UI render prop", () => {
    const html = renderToStaticMarkup(
      h(
        PromptComposer,
        { render: h("form", { id: "composer-form" }) },
        h(PromptComposerInput, { "aria-label": "Prompt" }),
      ),
    );

    assert.match(tagFor(html, "prompt-composer"), /^<form\b/);
    assert.equal(attribute(html, "prompt-composer", "id"), "composer-form");
  });

  test("renders attachments, params, input, actions, and submit slots", () => {
    const html = renderToStaticMarkup(
      h(
        PromptComposer,
        null,
        h(
          PromptComposerAttachments,
          { "aria-label": "Attachments" },
          h("span", null, "ref.png"),
        ),
        h(
          PromptComposerInput,
          {
            "aria-label": "Prompt",
            placeholder: "Describe",
            clearable: true,
            clearLabel: "Clear prompt",
            defaultValue: "Sunset",
          },
        ),
        h(PromptComposerParams, { "aria-label": "Parameters" }, h("span", null, "16:9")),
        h(
          PromptComposerActions,
          null,
          h("button", { type: "button" }, "Attach"),
          h(PromptComposerSubmit, { cost: "12" }, "Generate"),
        ),
      ),
    );

    assert.equal(attribute(html, "prompt-composer-attachments", "role"), "group");
    assert.equal(attribute(html, "prompt-composer-params", "role"), "group");
    assert.ok(tagFor(html, "prompt-composer-input"));
    assert.equal(attribute(html, "textarea", "enterkeyhint"), "send");
    assert.equal(attribute(html, "textarea", "aria-label"), "Prompt");
    assert.ok(html.includes('aria-label="Clear prompt"'));
    assert.ok(tagFor(html, "prompt-composer-actions"));
    assert.equal(attribute(html, "prompt-composer-submit", "data-variant"), "brand");
    assert.equal(attribute(html, "prompt-composer-submit", "type"), "submit");
    assert.ok(tagFor(html, "prompt-composer-cost"));
    assert.ok(html.includes("12"));
  });

  test("hides cost slot and marks submit busy while loading", () => {
    const html = renderToStaticMarkup(
      h(
        PromptComposerSubmit,
        { loading: true, loadingText: "Generating...", cost: "12" },
        "Generate",
      ),
    );

    assert.equal(attribute(html, "prompt-composer-submit", "aria-busy"), "true");
    assert.equal(tagFor(html, "prompt-composer-cost"), "");
    assert.ok(html.includes("Generating..."));
  });

  test("complies with PerPix design-token and Liquid Glass rules", () => {
    const code = source.replace(/\/\*[\s\S]*?\*\//g, "");

    assert.ok(!/backdrop-blur|backdrop-filter/.test(code));
    assert.ok(!/transition-all/.test(code));
    assert.ok(!/text-\[[^\]]*px\]/.test(code));
    assert.ok(!/rounded-\[/.test(code));
    assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(code));
    assert.ok(!/\brgb\s*\(/.test(code));
    assert.ok(!/\b(?:p|px|py|ps|pe|pt|pb|m|mx|my|ms|me|mt|mb|gap|size|w|h|min-h|min-w)-\d+\.\d+/.test(code));
    assert.ok(!/\bany\b/.test(code));
  });
});
