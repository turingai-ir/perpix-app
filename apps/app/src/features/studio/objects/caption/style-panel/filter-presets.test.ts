import { describe, expect, it } from "vite-plus/test";

import type { CaptionPreset } from "../presets/preset";
import { groupPresets, presetCategories } from "./filter-presets";

const preset = (
  uuid: string,
  name: string,
  tags?: string[],
): CaptionPreset => ({
  uuid,
  name,
  tags,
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

describe("filtering by category", () => {
  const ready = [
    preset("style_01", "Yellow", ["hype"]),
    preset("style_02", "Box", ["boxed", "minimal"]),
    preset("style_03", "Plain", ["minimal"]),
  ];

  it("keeps only the styles filed under the category", () => {
    const groups = groupPresets(data, "", ready, "minimal");
    expect(groups.map((g) => g.items.map((p) => p.uuid))).toEqual([
      ["style_02", "style_03"],
    ]);
  });

  it("narrows by name and category together", () => {
    const groups = groupPresets(data, "box", ready, "minimal");
    expect(groups.map((g) => g.items.map((p) => p.uuid))).toEqual([
      ["style_02"],
    ]);
  });

  it("shows everything when no category is picked", () => {
    expect(groupPresets(data, "", ready, null).map((g) => g.key)).toEqual([
      "ready",
      "system",
      "mine",
    ]);
  });
});

describe("presetCategories", () => {
  it("lists the categories in use, in the package's order, with how many styles each has", () => {
    const ready = [
      preset("a", "A", ["minimal", "hype"]),
      preset("b", "B", ["minimal"]),
      preset("c", "C"),
    ];
    expect(presetCategories(ready)).toEqual([
      { tag: "hype", count: 1 },
      { tag: "minimal", count: 2 },
    ]);
  });

  it("ignores a tag the package does not know", () => {
    expect(presetCategories([preset("a", "A", ["unknown"])])).toEqual([]);
  });
});
