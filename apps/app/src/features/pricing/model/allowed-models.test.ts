import { describe, expect, it } from "vite-plus/test";
import { resolveAllowedModelNames } from "./allowed-models";

const free = { is_default_plan: true, plan: { allowed_models: ["A"] } };
const paid = { is_default_plan: false, plan: { allowed_models: [] } };

describe("resolveAllowedModelNames", () => {
  it("limits a free user to the default plan models", () => {
    expect(resolveAllowedModelNames(free, free)).toEqual(["A"]);
  });

  it("opens every model for a paid subscription of either kind", () => {
    expect(resolveAllowedModelNames(paid, free)).toBeUndefined();
    expect(resolveAllowedModelNames(free, paid)).toBeUndefined();
  });
});
