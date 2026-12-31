import { describe, expect, it } from "vite-plus/test";
import { REFERENCE_TEMPLATES } from "../references";
import { PRESET_REFERENCES } from "../preset-references";

describe("reference templates", () => {
  it("are exactly the curated presets", () => {
    expect(REFERENCE_TEMPLATES).toBe(PRESET_REFERENCES);
    expect(Object.keys(REFERENCE_TEMPLATES).length).toBeGreaterThanOrEqual(10);
  });

  it("each has a key role that sets a word apart by weight or size", () => {
    for (const [name, { template }] of Object.entries(REFERENCE_TEMPLATES)) {
      const key = template.roles.key;
      expect(key, name).toBeDefined();
      const bolder = (key?.weight ?? 0) > template.base.font.weight;
      const bigger = (key?.scale ?? 1) >= 1.2;
      expect(bolder || bigger, name).toBe(true);
    }
  });
});
