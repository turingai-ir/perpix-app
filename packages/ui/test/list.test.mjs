import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, test } from "vite-plus/test";
import { ActionTile } from "../src/components/action-tile.tsx";
import { List, ListButton, ListSwitch } from "../src/components/list.tsx";

const attribute = (html, slot, name) =>
  html
    .match(new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`))?.[0]
    .match(new RegExp(` ${name}="([^"]*)"`))?.[1];

describe("ActionTile", () => {
  test("only a mode is a toggle; a plain action has no pressed state", () => {
    const action = renderToStaticMarkup(h(ActionTile, { icon: "i" }, "Copy"));
    const mode = renderToStaticMarkup(
      h(ActionTile, { icon: "i", pressed: true }, "Move"),
    );
    assert.equal(attribute(action, "action-tile", "aria-pressed"), undefined);
    assert.equal(attribute(mode, "action-tile", "aria-pressed"), "true");
  });
});

describe("List", () => {
  test("a switch is named by its title and described by its help", () => {
    const html = renderToStaticMarkup(
      h(
        List,
        null,
        h(ListSwitch, { checked: true, description: "Help" }, "Sound"),
      ),
    );
    const byId = (id) =>
      html.match(new RegExp(`id="${id}"[^>]*>([^<]*)<`))?.[1];
    assert.equal(byId(attribute(html, "switch", "aria-labelledby")), "Sound");
    assert.equal(byId(attribute(html, "switch", "aria-describedby")), "Help");
    assert.equal(attribute(html, "switch", "aria-checked"), "true");
  });

  test("a destructive row and a disabled row say so", () => {
    const html = renderToStaticMarkup(
      h(ListButton, { destructive: true, disabled: true }, "Delete"),
    );
    assert.equal(attribute(html, "list-button", "data-destructive"), "");
    assert.equal(attribute(html, "list-button", "disabled"), "");
  });
});
