import { describe, expect, it } from "vite-plus/test";

import type { CaptionPreset } from "../presets/preset";
import { groupPresets } from "./filter-presets";

const preset = (uuid: string, name: string): CaptionPreset => ({
  uuid,
  name,
  config: {},
  schema_version: 1,
  is_active: true,
  sort_order: 0,
});

const data = {
  system: [preset("a", "Neon"), preset("b", "Classic")],
  mine: [preset("c", "My neon")],
};

describe("groupPresets", () => {
  it("returns both groups, and none while nothing has loaded", () => {
    expect(groupPresets(data, "").map((g) => g.key)).toEqual([
      "system",
      "mine",
    ]);
    expect(groupPresets(undefined, "")).toEqual([]);
  });

  it("narrows by name, ignoring case, and drops groups left empty", () => {
    const groups = groupPresets(data, "  NEON ");
    expect(groups.map((g) => g.items.map((p) => p.uuid))).toEqual([
      ["a"],
      ["c"],
    ]);
    expect(groupPresets(data, "classic").map((g) => g.key)).toEqual(["system"]);
    expect(groupPresets(data, "zzz")).toEqual([]);
  });

  it("puts the ready-made styles first, even before anything has loaded", () => {
    const ready = [preset("style_01", "Ready")];
    expect(groupPresets(undefined, "", ready).map((g) => g.key)).toEqual([
      "ready",
    ]);
    expect(groupPresets(data, "", ready).map((g) => g.key)).toEqual([
      "ready",
      "system",
      "mine",
    ]);
    expect(groupPresets(data, "ready", ready).map((g) => g.key)).toEqual([
      "ready",
    ]);
  });
});
