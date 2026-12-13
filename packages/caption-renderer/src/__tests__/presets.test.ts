// @ts-nocheck -- reads files with Node, whose types this package does not load
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";
import { normalizeTemplate } from "../normalize";
import { CaptionRenderer } from "../renderer";
import { SAMPLE_WORDS } from "../samples";
import { CAPTION_CONFIG_SCHEMA_VERSION } from "../template";

const DIR = new URL("../../presets/", import.meta.url);

interface PresetFile {
  name: string;
  sort_order: number;
  schema_version: number;
  config: Record<string, unknown>;
}

const presets: Array<[string, PresetFile]> = readdirSync(DIR)
  .filter((file: string) => file.endsWith(".json"))
  .sort()
  .map((file: string) => [
    file,
    JSON.parse(readFileSync(new URL(file, DIR), "utf8")) as PresetFile,
  ]);

const measure = (text: string) => text.length * 30;
const MINIMAL = new Set(["مینیمال پویا", "جعبه زیرنویس"]);

const rgb = (hex: string) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const distance = (a: string, b: string) =>
  Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]!));

describe("caption presets", () => {
  it("ships a full set with unique names and sort orders", () => {
    expect(presets.length).toBeGreaterThanOrEqual(10);
    expect(new Set(presets.map(([, p]) => p.name)).size).toBe(presets.length);
    expect(new Set(presets.map(([, p]) => p.sort_order)).size).toBe(
      presets.length,
    );
  });

  describe.each(presets)("%s", (_file, preset) => {
    const raw = preset.config as {
      animators: unknown[];
      decorations: unknown[];
      base: { font: { family: string } };
    };

    it("has the stored envelope", () => {
      expect(typeof preset.name).toBe("string");
      expect(preset.schema_version).toBe(CAPTION_CONFIG_SCHEMA_VERSION);
      expect(Number.isInteger(preset.sort_order)).toBe(true);
    });

    it("survives normalization unchanged", () => {
      const template = normalizeTemplate(preset.config);
      expect(template).toEqual(preset.config);
      expect(normalizeTemplate(template)).toEqual(template);
      expect(template.animators).toHaveLength(raw.animators.length);
      expect(template.decorations).toHaveLength(raw.decorations.length);
      expect(template.base.font.family).toBe(raw.base.font.family);
      expect(template.animators.length).toBeGreaterThan(0);
      if (!MINIMAL.has(preset.name)) {
        expect(
          template.animators.length + template.decorations.length,
        ).toBeGreaterThan(2);
      }
    });

    it("avoids letter-scope animation that would break Persian joining", () => {
      const template = normalizeTemplate(preset.config);
      expect(template.base.text.letterSpacing).toBe(0);
      for (const animator of template.animators) {
        expect(animator.select.scope).not.toBe("char");
      }
    });

    it("has a key role that is clearly distinct from the base", () => {
      const template = normalizeTemplate(preset.config);
      const key = template.roles.key;
      expect(key).toBeDefined();
      const recoloured =
        key?.color !== undefined &&
        distance(key.color, template.base.fill.color) >= 120;
      const bigger = (key?.scale ?? 1) >= 1.2;
      expect(recoloured || bigger).toBe(true);
      expect(bigger).toBe(true);
      expect(key?.weight ?? 0).toBeGreaterThanOrEqual(
        template.base.font.weight,
      );
      expect(template.base.text.lineHeight).toBeGreaterThanOrEqual(1.3);
    });

    it.each(["fa", "en"] as const)(
      "renders %s at active-word times",
      (lang) => {
        const renderer = new CaptionRenderer(
          normalizeTemplate(preset.config),
          measure,
        );
        renderer.setWords(SAMPLE_WORDS[lang]);
        let drawn = 0;
        for (const time of [350, 900, 1500, 2100, 4400, 5200]) {
          drawn += renderer.commands(time, 1080, 1920).length;
        }
        expect(drawn).toBeGreaterThan(0);
      },
    );
  });
});
