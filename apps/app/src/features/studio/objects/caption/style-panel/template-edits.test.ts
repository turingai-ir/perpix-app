import { describe, expect, it } from "vite-plus/test";
import { normalizeTemplate } from "@perpix/caption-renderer";

import {
  toHexColor,
  withActiveColor,
  withKeyScale,
  withPreviousColor,
  withShadow,
  withStrokeWidth,
  withTextColor,
} from "./template-edits";

describe("template edits", () => {
  it("keeps colours a colour input accepts and replaces the rest", () => {
    expect(toHexColor("#FFAA00")).toBe("#ffaa00");
    expect(toHexColor("#fa0")).toBe("#ffaa00");
    expect(toHexColor("rgba(0,0,0,0.5)", "#000000")).toBe("#000000");
  });

  it("turns the gradient off when a plain text colour is picked", () => {
    const base = normalizeTemplate(undefined);
    const gradient = {
      ...base,
      base: {
        ...base.base,
        fill: {
          ...base.base.fill,
          gradient: { enabled: true, from: "#fff", to: "#000" },
        },
      },
    };
    const next = withTextColor(gradient, "#ff0000");
    expect(next.base.fill.color).toBe("#ff0000");
    expect(next.base.fill.gradient.enabled).toBe(false);
  });

  it("never lets the stroke go negative and toggles the shadow", () => {
    const base = normalizeTemplate(undefined);
    expect(withStrokeWidth(base, -3).base.stroke.width).toBe(0);
    expect(withShadow(base, true).base.shadow.enabled).toBe(true);
  });

  it("updates active/previous colours and clamps key word scale", () => {
    const base = normalizeTemplate(undefined);
    expect(withActiveColor(base, "#00ff00").states.active.color).toBe(
      "#00ff00",
    );
    expect(withPreviousColor(base, "#cccccc").states.previous?.color).toBe(
      "#cccccc",
    );
    expect(withKeyScale(base, 0.5).roles.key?.scale).toBe(1);
    expect(withKeyScale(base, 1.35).roles.key?.scale).toBe(1.35);
    expect(withKeyScale(base, 2.5).roles.key?.scale).toBe(1.6);
  });
});
