import { describe, expect, it } from "vite-plus/test";

import { importBlocker, parseModelImport } from "./model-import";

const rates = {
  input: 100_000,
  output: 500_000,
  cache_read: 10_000,
  cache_creation: 125_000,
};
const fixture = (
  pricing: unknown = {
    upstream_model: "claude-haiku-5-5",
    protocol: "anthropic_messages",
    customer: rates,
    upstream: rates,
  },
) =>
  JSON.stringify({
    model: {
      model_owner: "ANTHROPIC",
      name: "ANTHROPIC_CLAUDE_HAIKU_5_5",
      tags: ["llm"],
    },
    providers: { KIE: { priority: 20, is_active: true, llm_pricing: pricing } },
  });

describe("model import", () => {
  it("reads an LLM fixture into a model, its links and prices", () => {
    const parsed = parseModelImport(fixture());
    expect(parsed.ok && parsed.plan.model.name).toBe(
      "ANTHROPIC_CLAUDE_HAIKU_5_5",
    );
    expect(parsed.ok && parsed.plan.providers[0]).toMatchObject({
      name: "KIE",
      link: { priority: 20, is_active: true },
      pricing: { upstream_model: "claude-haiku-5-5" },
    });
  });

  it("maps modes to modes_supported and keeps media links without prices", () => {
    const parsed = parseModelImport(
      JSON.stringify({
        model: {
          model_owner: "GOOGLE",
          name: "X",
          modes: { text_to_image: { value: "text_to_image" } },
        },
        providers: { KIE: { modes: { _shared: {} } } },
      }),
    );
    expect(parsed.ok && parsed.plan.model).toHaveProperty("modes_supported");
    expect(parsed.ok && parsed.plan.providers[0].pricing).toBeNull();
  });

  it("accepts a provider that serves only the Responses API", () => {
    const parsed = parseModelImport(
      fixture({
        upstream_model: "gpt-6-2-sol",
        protocol: "openai_responses",
        customer: rates,
        upstream: rates,
      }),
    );
    expect(parsed.ok && parsed.plan.providers[0].pricing?.protocol).toBe(
      "openai_responses",
    );
  });

  it.each([
    ["not json", "JSON معتبر"],
    [
      fixture({
        upstream_model: "m",
        protocol: "anthropic_messages",
        customer: rates,
        upstream: { input: null, output: null },
      }),
      "نرخ ورودی",
    ],
    [
      fixture({
        upstream_model: "m",
        protocol: "anthropic_messages",
        customer: rates,
        upstream: { input: 1, output: 1 },
      }),
      "چهار نرخ",
    ],
    [
      fixture({
        upstream_model: "m",
        protocol: "anthropic_messages",
        customer: { ...rates, output: 1 },
        upstream: rates,
      }),
      "کمتر از هزینه",
    ],
    [
      fixture({
        upstream_model: "m",
        protocol: "grpc",
        customer: rates,
        upstream: rates,
      }),
      "protocol",
    ],
    [
      JSON.stringify({
        model: { name: "X", model_owner: "A", typo: 1 },
        providers: { KIE: {} },
      }),
      "typo",
    ],
  ])("refuses %#", (text, message) => {
    const parsed = parseModelImport(text);
    expect(!parsed.ok && parsed.error).toContain(message);
  });

  it("asks for every provider UUID and accepts a blank model UUID as a new model", () => {
    const parsed = parseModelImport(fixture());
    if (!parsed.ok) throw new Error("fixture must parse");
    const uuid = "de84ee16-9feb-48c3-b6ff-603f149eaed9";
    expect(importBlocker(parsed.plan, "", {})).toContain("KIE");
    expect(importBlocker(parsed.plan, "x", { KIE: uuid })).toContain("مدل");
    expect(importBlocker(parsed.plan, "", { KIE: uuid })).toBeNull();
  });

  it("validates model.meta.official_llm_pricing when present", () => {
    const withMeta = (official: unknown) =>
      JSON.stringify({
        model: {
          model_owner: "ANTHROPIC",
          name: "ANTHROPIC_CLAUDE_SONNET_5_6",
          tags: ["llm"],
          meta: { official_llm_pricing: official },
        },
        providers: {
          KIE: {
            priority: 20,
            is_active: true,
            llm_pricing: {
              upstream_model: "claude-sonnet-5-6",
              protocol: "anthropic_messages",
              customer: rates,
              upstream: rates,
            },
          },
        },
      });

    expect(
      parseModelImport(
        withMeta({
          input: 200_000,
          output: 1_000_000,
          cache_read: 10_000,
          cache_creation: 250_000,
        }),
      ).ok,
    ).toBe(true);

    const invalid = parseModelImport(withMeta({ input: 0, output: 1_000_000 }));
    expect(!invalid.ok && invalid.error).toContain("official_llm_pricing");
  });
});
