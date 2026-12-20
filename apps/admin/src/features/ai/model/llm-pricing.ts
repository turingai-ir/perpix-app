import type { components } from "@/services/api/api";
import { persianNumbersToEnglish } from "@/utils/number";

export type LlmLinkPricing = components["schemas"]["LinkPricingSchema"];
type Rates = LlmLinkPricing["customer"];
export type Protocol = LlmLinkPricing["protocol"];

/** Prices as the admin types them: US dollars per one million tokens. */
export type RatesForm = Record<keyof Required<Rates>, string>;

export interface LlmPricingForm {
  upstreamModel: string;
  protocol: Protocol;
  upstream: RatesForm;
  /** The customer pays exactly what the provider charges us. */
  sameAsCost: boolean;
  customer: RatesForm;
}

const USDMICRO = 1_000_000;
const RATE_KEYS = ["input", "output", "cache_read", "cache_creation"] as const;

const emptyRates = (): RatesForm => ({
  input: "",
  output: "",
  cache_read: "",
  cache_creation: "",
});

const ratesToForm = (rates: Rates): RatesForm => {
  const form = emptyRates();
  for (const key of RATE_KEYS) {
    const value = rates[key];
    form[key] = value == null ? "" : String(value / USDMICRO);
  }
  return form;
};

export function formFromPricing(
  pricing: LlmLinkPricing | null,
  defaultProtocol = "anthropic_messages" as Protocol,
): LlmPricingForm {
  if (!pricing) {
    return {
      upstreamModel: "",
      protocol: defaultProtocol,
      upstream: emptyRates(),
      sameAsCost: true,
      customer: emptyRates(),
    };
  }
  const upstream = ratesToForm(pricing.upstream);
  const customer = ratesToForm(pricing.customer);
  return {
    upstreamModel: pricing.upstream_model,
    protocol: pricing.protocol,
    upstream,
    customer,
    sameAsCost: RATE_KEYS.every((key) => upstream[key] === customer[key]),
  };
}

/** Claude models speak Anthropic's API; every other text model speaks OpenAI's. */
export const protocolForOwner = (owner: string) =>
  (owner === "ANTHROPIC" ? "anthropic_messages" : "openai_chat") as Protocol;

export const usdPerMillion = (usdmicro: number) => `$${usdmicro / USDMICRO}`;

/** A typed decimal in any digits, with ".", "٫" or "," as the separator; NaN if unclear. */
function parseDecimal(text: string): number {
  let value = persianNumbersToEnglish(text.trim()).replace(/٬/g, "");
  // "1,000" may mean a thousand, so it is refused rather than read as 1.
  if (!/^[1-9]\d*,\d{3}$/.test(value)) value = value.replace(/[,٫]/, ".");
  return /^(\d+(\.\d*)?|\.\d+)$/.test(value) ? Number(value) : Number.NaN;
}

function parseRates(form: RatesForm): Rates | string {
  const parse = (text: string) =>
    text.trim() === "" ? null : Math.round(parseDecimal(text) * USDMICRO);
  const input = parse(form.input);
  const output = parse(form.output);
  const cache_read = parse(form.cache_read);
  const cache_creation = parse(form.cache_creation);
  if (!input || !output || input < 0 || output < 0) {
    return "قیمت ورودی و خروجی باید عددی بزرگ‌تر از صفر باشد.";
  }
  for (const value of [cache_read, cache_creation]) {
    if (value !== null && !(value >= 0)) return "قیمت cache معتبر نیست.";
  }
  return { input, output, cache_read, cache_creation };
}

/** The request body for the form, or the message to show the admin. */
export function pricingFromForm(form: LlmPricingForm): LlmLinkPricing | string {
  const upstreamModel = form.upstreamModel.trim();
  if (!upstreamModel) return "نام مدل نزد ارائه‌دهنده را بنویسید.";
  const upstream = parseRates(form.upstream);
  if (typeof upstream === "string") return upstream;
  if (
    form.protocol === "anthropic_messages" &&
    (upstream.cache_read == null || upstream.cache_creation == null)
  ) {
    return "برای API از نوع Anthropic هر دو قیمت cache لازم است.";
  }
  const customer = form.sameAsCost ? upstream : parseRates(form.customer);
  if (typeof customer === "string") return customer;
  const effective = (rates: Rates) => [
    rates.input,
    rates.output,
    rates.cache_read ?? rates.input,
    rates.cache_creation ?? rates.input,
  ];
  const cost = effective(upstream);
  if (effective(customer).some((rate, i) => rate < cost[i])) {
    return "قیمت مشتری نمی‌تواند کمتر از هزینهٔ ارائه‌دهنده باشد.";
  }
  return {
    upstream_model: upstreamModel,
    protocol: form.protocol,
    upstream,
    customer,
  };
}
