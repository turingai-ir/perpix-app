import { describe, expect, it } from "vite-plus/test";
import { evaluate, type Unit } from "../animators";
import { normalizeTemplate } from "../normalize";
import presetJson from "../../presets/01.json";

const word = { text: "x", startMs: 1000, endMs: 1500 } as never;
describe("key word motion", () => {
  const template = normalizeTemplate(presetJson.config);
  const unit: Unit = {
    scope: "word",
    index: 1,
    count: 2,
    role: "key",
    word,
    seedIndex: 1,
  };
  const page = { startMs: 0, endMs: 3000 };
  const at = (t: number) => evaluate(template, unit, page, t).scale;
  it("enters small, then never shrinks after the word is spoken", () => {
    expect(at(0)).toBeLessThan(0.7);
    expect(at(2500)).toBeGreaterThanOrEqual(at(1200) - 1e-9);
    expect(at(1600)).toBeGreaterThanOrEqual(at(1500) - 1e-9);
  });
});
