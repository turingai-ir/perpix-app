import { describe, expect, it } from "vite-plus/test";
import { REFERENCE_TEMPLATES } from "../references";

describe("reference templates", () => {
  it("each has a key role that sets a word apart by weight or size", () => {
    for (const [name, { template }] of Object.entries(REFERENCE_TEMPLATES)) {
      const key = template.roles.key;
      expect(key, name).toBeDefined();
      const bolder = (key?.weight ?? 0) > template.base.font.weight;
      const bigger = (key?.scale ?? 1) > 1;
      expect(bolder || bigger, name).toBe(true);
    }
  });

  it("does not make a key word on its own where a template had no rule for it", () => {
    expect(REFERENCE_TEMPLATES.classic?.template.roleRules).toEqual([]);
    expect(REFERENCE_TEMPLATES.neon?.template.roleRules).toEqual([]);
  });
});
