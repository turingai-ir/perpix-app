import { describe, expect, it } from "vite-plus/test";
import { readinessIssues } from "./model-readiness";

const base = {
  is_llm: true,
  llm_priced: true,
  min_cost: null,
  active_provider_count: 1,
  available_provider_count: 1,
};

describe("readinessIssues", () => {
  it("is empty for a priced LLM with a usable provider", () => {
    expect(readinessIssues(base)).toEqual([]);
  });

  it("flags an LLM without a token price", () => {
    expect(readinessIssues({ ...base, llm_priced: false })).toEqual([
      "unpriced",
    ]);
  });

  it("prices a media model by its cost range, not the LLM price", () => {
    const media = { ...base, is_llm: false, llm_priced: false };
    expect(readinessIssues({ ...media, min_cost: 5 })).toEqual([]);
    expect(readinessIssues(media)).toEqual(["unpriced"]);
  });

  it("separates no provider from providers that are all unavailable", () => {
    expect(
      readinessIssues({
        ...base,
        active_provider_count: 0,
        available_provider_count: 0,
      }),
    ).toEqual(["no_provider"]);
    expect(readinessIssues({ ...base, available_provider_count: 0 })).toEqual([
      "providers_unavailable",
    ]);
  });
});
