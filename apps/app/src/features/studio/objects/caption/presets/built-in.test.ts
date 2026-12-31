import { describe, expect, it } from "vite-plus/test";
import { REFERENCE_TEMPLATES } from "@perpix/caption-renderer";

import { BUILT_IN_PRESETS } from "./built-in";

describe("BUILT_IN_PRESETS", () => {
  it("carries each designed style's categories", () => {
    const first = BUILT_IN_PRESETS[0]!;
    expect(first.tags).toEqual(REFERENCE_TEMPLATES[first.uuid]!.tags);
    expect(
      BUILT_IN_PRESETS.every((preset) => (preset.tags ?? []).length > 0),
    ).toBe(true);
  });
});
