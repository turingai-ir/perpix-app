import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, test } from "vite-plus/test";
import {
  iconAnimationProps,
  withIconAnimation,
} from "../src/lib/icon-animation.ts";

const COMPONENTS_DIR = new URL("../src/components", import.meta.url).pathname;

/**
 * Interactive components that can host `@animateicons/react` icons (either via
 * children, icon slots, or internal icon controls) must wire `icon-animation`.
 */
const INTERACTIVE_ICON_COMPONENTS = [
  "accordion.tsx",
  "alert.tsx",
  "bottom-navigation.tsx",
  "button.tsx",
  "card.tsx",
  "checkbox.tsx",
  "chip.tsx",
  "dropdown-menu.tsx",
  "input.tsx",
  "link.tsx",
  "radio-group.tsx",
  "select.tsx",
  "table.tsx",
  "tabs.tsx",
  "textarea.tsx",
  "toast.tsx",
  "toggle.tsx",
  "toolbar.tsx",
  "typography.tsx",
  "_select/select-field-options.tsx",
  "_select/select-field-search.tsx",
  "_select/select-field-trigger.tsx",
];

describe("icon-animation helpers", () => {
  test("withIconAnimation preserves consumer handlers", () => {
    const calls = [];
    const handlers = withIconAnimation({
      onMouseEnter: () => calls.push("enter"),
      onMouseLeave: () => calls.push("leave"),
      onPointerDown: () => calls.push("down"),
      onPointerCancel: () => calls.push("cancel"),
    });
    const fakeEvent = { currentTarget: null, pointerType: "mouse" };
    handlers.onMouseEnter(fakeEvent);
    handlers.onMouseLeave(fakeEvent);
    handlers.onPointerDown(fakeEvent);
    handlers.onPointerCancel(fakeEvent);
    assert.deepEqual(calls, ["enter", "leave", "down", "cancel"]);
  });

  test("iconAnimationProps returns all four hover/tap handlers", () => {
    const props = iconAnimationProps();
    assert.equal(typeof props.onMouseEnter, "function");
    assert.equal(typeof props.onMouseLeave, "function");
    assert.equal(typeof props.onPointerDown, "function");
    assert.equal(typeof props.onPointerCancel, "function");
  });
});

describe("packages/ui interactive icon animation coverage", () => {
  for (const relPath of INTERACTIVE_ICON_COMPONENTS) {
    test(`${relPath} wires icon-animation`, () => {
      const source = readFileSync(join(COMPONENTS_DIR, relPath), "utf8");
      assert.match(
        source,
        /@perpix\/ui\/lib\/icon-animation/,
        `${relPath} must import from @perpix/ui/lib/icon-animation`,
      );
    });
  }

  test("no component manually calls triggerChildIcons without withIconAnimation/iconAnimationProps", () => {
    const entries = readdirSync(COMPONENTS_DIR).filter((name) =>
      name.endsWith(".tsx"),
    );
    for (const file of entries) {
      const source = readFileSync(join(COMPONENTS_DIR, file), "utf8");
      assert.doesNotMatch(
        source,
        /triggerChildIcons\(/,
        `${file} should use withIconAnimation or iconAnimationProps instead of manual triggerChildIcons calls`,
      );
    }
  });
});
