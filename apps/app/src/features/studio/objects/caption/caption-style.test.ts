import { describe, expect, it } from "vite-plus/test";
import { normalizeTemplate } from "@perpix/caption-renderer";

import {
  sampleOf,
  withAnchor,
  withPreset,
  withSafeZone,
} from "./caption-style";

describe("caption style", () => {
  it("takes a preset's look but keeps the anchor and safe zone the user chose", () => {
    const current = withAnchor(
      withSafeZone(normalizeTemplate(undefined), true),
      "bottom",
    );
    const next = withPreset(current, {
      version: 2,
      layout: { anchor: "top", safeZone: "none" },
    });
    expect(next.layout.anchor).toBe("bottom");
    expect(next.layout.safeZone).toBe("reels");
  });

  it("moves only the anchor", () => {
    const base = normalizeTemplate(undefined);
    const moved = withAnchor(base, "middle");
    expect(moved.layout.anchor).toBe("middle");
    expect(moved.base).toEqual(base.base);
  });

  it("shows the first words from 0, at a moment of the second", () => {
    const sample = sampleOf([
      { text: "a", startMs: 1000, endMs: 1200 },
      { text: "b", startMs: 1200, endMs: 1600 },
    ]);
    expect(sample.words[0]?.startMs).toBe(0);
    expect(sample.timeMs).toBe(400);
  });
});
