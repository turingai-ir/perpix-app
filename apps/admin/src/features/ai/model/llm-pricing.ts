import type { components } from "@/services/api/api";
import { persianNumbersToEnglish } from "@/utils/number";

export type LlmLinkPricing = components["schemas"]["Pricing"];
type Rates = LlmLinkPricing["customer"];
type Tier = components["schemas"]["TokenTier"];
export type Protocol = LlmLinkPricing["protocol"];

/** Prices as the admin types them: US dollars per one million tokens. */
export type RatesForm = Record<keyof Required<Tier>, string>;

export interface LlmPricingForm {
  upstreamModel: string;
  protocol: Protocol;
  upstream: RatesForm;
  /** The customer pays exactly what the provider charges us. */
  sameAsCost: boolean;
  customer: RatesForm;
  /** Prompt size in tokens past which the long-context rates apply to the whole request; "" for none. */
  longAbove: string;
  upstreamLong: RatesForm;
  customerLong: RatesForm;
}

const USDMICRO = 1_000_000;
const RATE_KEYS = ["input", "output", "cache_read", "cache_creation"] as const;

const emptyRates = (): RatesForm => ({
  input: "",
  output: "",
  cache_read: "",
  cache_creation: "",
});

const ratesToForm = (rates: Tier | null | undefined): RatesForm => {
  if (!rates) return emptyRates();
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
      longAbove: "",
      upstreamLong: emptyRates(),
      customerLong: emptyRates(),
    };
  }
  const upstream = ratesToForm(pricing.upstream);
  const customer = ratesToForm(pricing.customer);
  const upstreamLong = ratesToForm(pricing.upstream.long_context);
  const customerLong = ratesToForm(pricing.customer.long_context);
  const same = (a: RatesForm, b: RatesForm) =>
    RATE_KEYS.every((key) => a[key] === b[key]);
  const above =
    pricing.upstream.long_context_above ?? pricing.customer.long_context_above;
  return {
    upstreamModel: pricing.upstream_model,
    protocol: pricing.protocol,
    upstream,
    customer,
    sameAsCost:
      same(upstream, customer) &&
      same(upstreamLong, customerLong) &&
      pricing.upstream.long_context_above ===
        pricing.customer.long_context_above,
    longAbove: above == null ? "" : String(above),
    upstreamLong,
    customerLong,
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

function parseRates(form: RatesForm): Tier | string {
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

const effective = (rates: Tier) => [
  rates.input,
  rates.output,
  rates.cache_read ?? rates.input,
  rates.cache_creation ?? rates.input,
];

const covers = (customer: Tier, cost: Tier) =>
  effective(customer).every((rate, i) => rate >= effective(cost)[i]);

const missesCache = (rates: Tier) =>
  rates.cache_read == null || rates.cache_creation == null;

export const OFFICIAL_PRICING_META_KEY = "official_llm_pricing";

export function officialRatesFromMeta(
  meta: Record<string, unknown> | null | undefined,
): Pick<Tier, "input" | "output" | "cache_read" | "cache_creation"> | null {
  const raw = meta?.[OFFICIAL_PRICING_META_KEY];
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return null;
  }
  const candidate = raw as Partial<Tier>;
  if (
    typeof candidate.input !== "number" ||
    typeof candidate.output !== "number"
  ) {
    return null;
  }
  return {
    input: candidate.input,
    output: candidate.output,
    cache_read: candidate.cache_read ?? null,
    cache_creation: candidate.cache_creation ?? null,
  };
}

/** Conservative discount percentage across input and output; null when not cheaper. */
export function savingsPercent(
  customer: Pick<Tier, "input" | "output">,
  official: Pick<Tier, "input" | "output"> | null | undefined,
): number | null {
  if (!official) return null;
  const pct = (actual: number, list: number) =>
    list > actual ? Math.floor(((list - actual) / list) * 100) : 0;
  const discount = Math.min(
    pct(customer.input, official.input),
    pct(customer.output, official.output),
  );
  return discount > 0 ? discount : null;
}

export function emptyRatesForm(): RatesForm {
  return emptyRates();
}

export function officialFormFromMeta(
  meta: Record<string, unknown> | null | undefined,
): RatesForm {
  return ratesToForm(officialRatesFromMeta(meta));
}

/** Merges optional model-level official rates into meta (or removes the key when all fields are blank). */
export function mergeOfficialIntoMeta(
  meta: Record<string, unknown>,
  form: RatesForm,
): { ok: true; meta: Record<string, unknown> } | { ok: false; error: string } {
  const hasAny = RATE_KEYS.some((key) => form[key].trim() !== "");
  if (!hasAny) {
    const rest = { ...meta };
    delete rest[OFFICIAL_PRICING_META_KEY];
    return { ok: true, meta: rest };
  }
  const parsed = parseRates(form);
  if (typeof parsed === "string") {
    return { ok: false, error: `قیمت رسمی: ${parsed}` };
  }
  return {
    ok: true,
    meta: { ...meta, [OFFICIAL_PRICING_META_KEY]: parsed },
  };
}

/** The request body for the form, or the message to show the admin. */
export function pricingFromForm(form: LlmPricingForm): LlmLinkPricing | string {
  const upstreamModel = form.upstreamModel.trim();
  if (!upstreamModel) return "نام مدل نزد ارائه‌دهنده را بنویسید.";
  const upstream = parseRates(form.upstream);
  if (typeof upstream === "string") return upstream;
  const anthropic = form.protocol === "anthropic_messages";
  if (anthropic && missesCache(upstream)) {
    return "برای API از نوع Anthropic هر دو قیمت cache لازم است.";
  }
  const customer = form.sameAsCost ? upstream : parseRates(form.customer);
  if (typeof customer === "string") return customer;
  if (!covers(customer, upstream)) {
    return "قیمت مشتری نمی‌تواند کمتر از هزینهٔ ارائه‌دهنده باشد.";
  }
  if (!form.longAbove.trim()) {
    return {
      upstream_model: upstreamModel,
      protocol: form.protocol,
      upstream: { ...upstream, long_context_above: null, long_context: null },
      customer: { ...customer, long_context_above: null, long_context: null },
    };
  }
  const above = Number(persianNumbersToEnglish(form.longAbove.trim()));
  if (!Number.isInteger(above) || above < 1) {
    return "آستانهٔ کانتکست طولانی باید تعداد توکن (عدد صحیح مثبت) باشد.";
  }
  const upstreamLong = parseRates(form.upstreamLong);
  if (typeof upstreamLong === "string") return `کانتکست طولانی: ${upstreamLong}`;
  if (anthropic && missesCache(upstreamLong)) {
    return "کانتکست طولانی: برای API از نوع Anthropic هر دو قیمت cache لازم است.";
  }
  const customerLong = form.sameAsCost
    ? upstreamLong
    : parseRates(form.customerLong);
  if (typeof customerLong === "string") return `کانتکست طولانی: ${customerLong}`;
  if (!covers(customerLong, upstreamLong)) {
    return "قیمت کانتکست طولانی مشتری نمی‌تواند کمتر از هزینهٔ ارائه‌دهنده باشد.";
  }
  const tiered = (base: Tier, long: Tier): Rates => ({
    ...base,
    long_context_above: above,
    long_context: long,
  });
  return {
    upstream_model: upstreamModel,
    protocol: form.protocol,
    upstream: tiered(upstream, upstreamLong),
    customer: tiered(customer, customerLong),
  };
}
