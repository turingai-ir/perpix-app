import { describe, expect, it } from "vite-plus/test";

import {
  formFromPricing,
  mergeOfficialIntoMeta,
  OFFICIAL_PRICING_META_KEY,
  officialFormFromMeta,
  officialRatesFromMeta,
  pricingFromForm,
  savingsPercent,
} from "./llm-pricing";

const rates = {
  input: 800_000,
  output: 4_000_000,
  cache_read: 40_000,
  cache_creation: 1_000_000,
  long_context: null,
  long_context_above: null,
};
const stored = {
  upstream_model: "claude-sonnet-5-5",
  protocol: "anthropic_messages",
  upstream: rates,
  customer: rates,
} as Parameters<typeof formFromPricing>[0];

describe("LLM link pricing form", () => {
  const form = formFromPricing(stored);

  it("shows dollars per 1M tokens and saves back the same micro-dollars", () => {
    expect(form.upstream.input).toBe("0.8");
    expect(form.upstream.cache_read).toBe("0.04");
    expect(pricingFromForm(form)).toEqual(stored);
  });

  it("detects a sale price that differs from the cost", () => {
    const marked = formFromPricing({
      ...stored!,
      customer: {
        ...rates,
        input: 1_200_000,
        long_context: null,
        long_context_above: null,
      },
    });
    expect(marked.sameAsCost).toBe(false);
    expect(form.sameAsCost).toBe(true);
  });

  it("charges the cost when the sale price follows it", () => {
    const edited = { ...form, upstream: { ...form.upstream, input: "1" } };
    expect(pricingFromForm(edited)).toMatchObject({
      customer: { input: 1_000_000 },
    });
  });

  it("refuses selling below cost", () => {
    const below = {
      ...form,
      sameAsCost: false,
      customer: { ...form.customer, output: "1" },
    };
    expect(typeof pricingFromForm(below)).toBe("string");
  });

  it("requires both cache prices for Anthropic", () => {
    const missing = { ...form, upstream: { ...form.upstream, cache_read: "" } };
    expect(typeof pricingFromForm(missing)).toBe("string");
  });

  it("requires the upstream model name and positive prices", () => {
    expect(typeof pricingFromForm(formFromPricing(null))).toBe("string");
    expect(
      typeof pricingFromForm({
        ...form,
        upstream: { ...form.upstream, input: "abc" },
      }),
    ).toBe("string");
  });

  it("reads Persian and Arabic digits and either decimal mark", () => {
    const priced = (input: string) =>
      pricingFromForm({ ...form, upstream: { ...form.upstream, input } });
    for (const text of ["0,8", "۰٫۸", "٠٫٨", "۰.8"]) {
      expect(priced(text)).toMatchObject({ upstream: { input: 800_000 } });
    }
  });

  it("refuses text that could mean another number", () => {
    for (const input of ["1,000", "1.2.3", "1e3", "-1"]) {
      const edited = { ...form, upstream: { ...form.upstream, input } };
      expect(typeof pricingFromForm(edited)).toBe("string");
    }
  });

  it("keeps a long-context tier through the form and checks it", () => {
    const long = {
      input: 4_000_000,
      output: 20_000_000,
      cache_read: 400_000,
      cache_creation: 5_000_000,
    };
    const tiered = {
      ...rates,
      long_context_above: 100_000,
      long_context: long,
    };
    const saved = { ...stored!, upstream: tiered, customer: tiered };
    const tieredForm = formFromPricing(saved);
    expect(tieredForm.longAbove).toBe("100000");
    expect(tieredForm.sameAsCost).toBe(true);
    expect(pricingFromForm(tieredForm)).toEqual(saved);

    const cheaper = {
      ...tieredForm,
      sameAsCost: false,
      customer: tieredForm.upstream,
      customerLong: { ...tieredForm.upstreamLong, input: "1" },
    };
    expect(pricingFromForm(cheaper)).toMatch(/کانتکست طولانی/);
    expect(pricingFromForm({ ...tieredForm, longAbove: "0" })).toMatch(
      /آستانه/,
    );
  });

  it("reads, merges and clears model-level official rates in meta", () => {
    const official = {
      input: 2_000_000,
      output: 10_000_000,
      cache_read: 100_000,
      cache_creation: 2_500_000,
    };
    const loaded = officialFormFromMeta({
      [OFFICIAL_PRICING_META_KEY]: official,
    });
    expect(loaded.input).toBe("2");
    expect(mergeOfficialIntoMeta({ note: "keep" }, loaded)).toEqual({
      ok: true,
      meta: { note: "keep", [OFFICIAL_PRICING_META_KEY]: official },
    });
    expect(
      mergeOfficialIntoMeta(
        { note: "keep", [OFFICIAL_PRICING_META_KEY]: official },
        officialFormFromMeta({}),
      ),
    ).toEqual({ ok: true, meta: { note: "keep" } });
    expect(
      mergeOfficialIntoMeta({}, { ...officialFormFromMeta({}), input: "2" }),
    ).toMatchObject({ ok: false });
    expect(
      savingsPercent(
        rates,
        officialRatesFromMeta({ [OFFICIAL_PRICING_META_KEY]: official }),
      ),
    ).toBe(60);
    expect(savingsPercent(official, official)).toBeNull();
  });
});
