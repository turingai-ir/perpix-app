import { describe, expect, it } from "vite-plus/test";
import { normalizeTemplate } from "@perpix/caption-renderer";

import {
  previewTemplate,
  sampleOf,
  withAnchor,
  withFont,
  withPaging,
  withPreset,
  withSafeZone,
} from "./caption-style";

describe("caption paging style", () => {
  it("starts on the sentence rule", () => {
    expect(normalizeTemplate(undefined).layout.paging).toBe("sentence");
  });

  it("switches the style and leaves the rest of the look alone", () => {
    const base = normalizeTemplate(undefined);
    const next = withPaging(base, "sentence");
    expect(next.layout.paging).toBe("sentence");
    expect(next.base).toBe(base.base);
  });

  it("keeps the chosen paging style when a preset is applied", () => {
    const current = withPaging(normalizeTemplate(undefined), "word");
    const next = withPreset(current, {
      version: 1,
      layout: { paging: "auto" },
    });
    expect(next.layout.paging).toBe("word");
  });
});

describe("caption style", () => {
  it("takes a preset's look but keeps the anchor and safe zone the user chose", () => {
    const current = withAnchor(
      withSafeZone(normalizeTemplate(undefined), true),
      "bottom",
    );
    const next = withPreset(current, {
      version: 1,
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
      version: 1,
      base: { font: { family: "Georgia", size: 90 } },
    };
    const kept = withPreset(own, config);
    expect(kept.base.font.family).toBe("uf-0123456789ab");
    expect(kept.base.font.size).toBe(90);
    const plain = withPreset(normalizeTemplate(undefined), config);
    expect(plain.base.font.family).toBe("Georgia");
  });

  it("replaces a built-in Studio sample font with the newly selected preset's font", () => {
    for (const studioFont of ["Digi Aladin", "Digi Darya", "Far Khodkar"]) {
      const current = withFont(normalizeTemplate(undefined), studioFont);
      const next = withPreset(current, {
        version: 1,
        base: { font: { family: "Dastkhat", size: 80 } },
      });
      expect(next.base.font.family).toBe("Dastkhat");
    }
  });

  it("moves only the anchor", () => {
    const base = normalizeTemplate(undefined);
    const moved = withAnchor(base, "middle");
    expect(moved.layout.anchor).toBe("middle");
    expect(moved.base).toEqual(base.base);
  });

  it("frames a preset for preview with its own font and paging centered", () => {
    const preview = previewTemplate({
      version: 1,
      base: { font: { family: "Digi Aladin", size: 80 } },
      layout: { anchor: "bottom", safeZone: "reels", paging: "word" },
    });
    expect(preview.base.font.family).toBe("Digi Aladin");
    expect(preview.layout.paging).toBe("word");
    expect(preview.layout.anchor).toBe("middle");
    expect(preview.layout.safeZone).toBe("none");
  });

  it("spaces sample words evenly, marks one as key, and picks the midpoint of it", () => {
    const sample = sampleOf([
      { text: "a", startMs: 1000, endMs: 1200 },
      { text: "b", startMs: 1200, endMs: 1600 },
      { text: "c", startMs: 1600, endMs: 1900 },
    ]);
    expect(sample.words[0]?.startMs).toBe(0);
    expect(sample.words[1]?.emphasis).toBe(true);
    expect(sample.words[0]?.emphasis).toBeUndefined();
    expect(sample.timeMs).toBe(
      (sample.words[1]!.startMs + sample.words[1]!.endMs) / 2,
    );
    expect(sample.timeMs).toBeGreaterThanOrEqual(500);
  });

  it("keeps existing role or emphasis marks in sample words", () => {
    const sample = sampleOf([
      { text: "a", startMs: 0, endMs: 200, role: "key" },
      { text: "b", startMs: 200, endMs: 400 },
    ]);
    expect(sample.words[0]?.role).toBe("key");
    expect(sample.words[1]?.emphasis).toBeUndefined();
  });

  it("handles empty and single-word captions in sampleOf", () => {
    expect(sampleOf([])).toEqual({ words: [], timeMs: 0 });
    const single = sampleOf([{ text: "a", startMs: 500, endMs: 700 }]);
    expect(single.words[0]?.emphasis).toBe(true);
    expect(single.timeMs).toBe(300);
  });
});
