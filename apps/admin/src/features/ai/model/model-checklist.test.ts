import { describe, expect, it } from "vite-plus/test";
import { modelChecklist, type ChecklistInput } from "./model-checklist";

const ready: ChecklistInput = {
  isActive: true,
  isLlm: true,
  minCost: null,
  links: [{ isActive: true, providerUuid: "p1" }],
  unavailableProviders: new Set(),
  hasLlmPrice: true,
};

const oks = (input: ChecklistInput) => modelChecklist(input).map((i) => i.ok);

describe("modelChecklist", () => {
  it("passes every step for a ready LLM", () => {
    expect(oks(ready)).toEqual([true, true, true, true]);
  });

  it("fails availability when the only active provider is skipped by routing", () => {
    const input = { ...ready, unavailableProviders: new Set(["p1"]) };
    expect(oks(input)).toEqual([true, true, false, true]);
  });

  it("ignores inactive links", () => {
    const input = {
      ...ready,
      links: [{ isActive: false, providerUuid: "p1" }],
    };
    expect(oks(input)).toEqual([true, false, false, true]);
  });

  it("keeps the price unknown while LLM prices load", () => {
    expect(oks({ ...ready, hasLlmPrice: undefined })[3]).toBeNull();
  });

  it("prices a media model by its cost range", () => {
    const media = { ...ready, isLlm: false, hasLlmPrice: false };
    expect(oks({ ...media, minCost: 3 })[3]).toBe(true);
    expect(oks(media)[3]).toBe(false);
  });
});
