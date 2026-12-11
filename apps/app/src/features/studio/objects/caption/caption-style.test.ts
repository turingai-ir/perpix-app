import { describe, expect, it } from "vite-plus/test";
import { normalizeTemplate } from "@perpix/caption-renderer";

import {
  sampleOf,
  withAnchor,
  withFont,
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
      version: 3,
      layout: { anchor: "top", safeZone: "none" },
    });
    expect(next.layout.anchor).toBe("bottom");
    expect(next.layout.safeZone).toBe("reels");
  });

  it("changes only the font family", () => {
    const base = normalizeTemplate(undefined);
    const changed = withFont(base, "uf-0123456789ab");
    expect(changed.base.font.family).toBe("uf-0123456789ab");
    expect(changed.base.font.size).toBe(base.base.font.size);
    expect(changed.layout).toEqual(base.layout);
  });

  it("keeps a font the user brought through a preset, and takes the preset's own otherwise", () => {
    const own = withFont(normalizeTemplate(undefined), "uf-0123456789ab");
    const config = {
      version: 3,
      base: { font: { family: "Georgia", size: 90 } },
    };
    const kept = withPreset(own, config);
    expect(kept.base.font.family).toBe("uf-0123456789ab");
    expect(kept.base.font.size).toBe(90);
    const plain = withPreset(normalizeTemplate(undefined), config);
    expect(plain.base.font.family).toBe("Georgia");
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
