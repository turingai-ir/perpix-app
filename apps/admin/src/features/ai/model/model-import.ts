import type {
  AiRegistryModelCreateRequest,
  AiRegistryModelProviderLinkUpdateRequest,
} from "./types";
import type { LlmLinkPricing } from "./llm-pricing";

/** The model fields the registry accepts; anything else in the JSON is refused so a typo cannot pass silently. */
const MODEL_FIELDS = [
  "model_owner",
  "name",
  "display_name",
  "description",
  "icon_url",
  "canonical_ui_schema",
  "tags",
  "supported_inputs",
  "supported_outputs",
  "is_active",
  "meta",
] as const;
const LINK_FIELDS = ["priority", "is_active", "modes"] as const;
const PROTOCOLS = ["anthropic_messages", "openai_chat", "openai_responses"];

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface ImportProvider {
  /** The provider's name in the JSON (KIE, RUNWARE...); its UUID is typed next to it. */
  name: string;
  link: AiRegistryModelProviderLinkUpdateRequest;
  pricing: LlmLinkPricing | null;
}

export interface ModelImportPlan {
  model: AiRegistryModelCreateRequest;
  providers: ImportProvider[];
}

export type ModelImportParse =
  | { ok: true; plan: ModelImportPlan }
  | { ok: false; error: string };

type JsonObject = Record<string, unknown>;

const isObject = (value: unknown): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const pick = (source: JsonObject, keys: readonly string[]): JsonObject =>
  Object.fromEntries(
    keys.filter((key) => key in source).map((k) => [k, source[k]]),
  );

const isPositiveInt = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value > 0;

function parseRates(value: unknown, where: string): string | null {
  if (!isObject(value)) return `${where}: نرخ‌ها نیامده است.`;
  if (!isPositiveInt(value.input) || !isPositiveInt(value.output)) {
    return `${where}: نرخ ورودی و خروجی باید عدد صحیح مثبت (usdmicro برای هر ۱ میلیون توکن) باشد.`;
  }
  for (const key of ["cache_read", "cache_creation"] as const) {
    const rate = value[key];
    const valid =
      rate == null ||
      (typeof rate === "number" && Number.isInteger(rate) && rate >= 0);
    if (!valid) return `${where}: نرخ ${key} معتبر نیست.`;
  }
  return null;
}

function parsePricing(
  value: unknown,
  name: string,
): { pricing: LlmLinkPricing } | { error: string } {
  const where = `${name}.llm_pricing`;
  if (!isObject(value)) return { error: `${where} باید یک شیء باشد.` };
  if (
    typeof value.upstream_model !== "string" ||
    !value.upstream_model.trim()
  ) {
    return { error: `${where}: upstream_model الزامی است.` };
  }
  if (
    typeof value.protocol !== "string" ||
    !PROTOCOLS.includes(value.protocol)
  ) {
    return { error: `${where}: protocol باید ${PROTOCOLS.join(" یا ")} باشد.` };
  }
  const rateError =
    parseRates(value.customer, `${where}.customer`) ??
    parseRates(value.upstream, `${where}.upstream`);
  if (rateError) return { error: rateError };

  const pricing = value as unknown as LlmLinkPricing;
  const { customer, upstream } = pricing;
  if (
    value.protocol === "anthropic_messages" &&
    (upstream.cache_read == null || upstream.cache_creation == null)
  ) {
    return { error: `${where}: برای Anthropic هر چهار نرخ upstream لازم است.` };
  }
  // The server refuses this too; saying it here keeps the batch from half-applying.
  const sold = (
    rate: number | null | undefined,
    cost: number | null | undefined,
    fallback: number,
    costFallback: number,
  ) => (rate ?? fallback) >= (cost ?? costFallback);
  const covers =
    customer.input >= upstream.input &&
    customer.output >= upstream.output &&
    sold(
      customer.cache_read,
      upstream.cache_read,
      customer.input,
      upstream.input,
    ) &&
    sold(
      customer.cache_creation,
      upstream.cache_creation,
      customer.input,
      upstream.input,
    );
  if (!covers)
    return {
      error: `${where}: قیمت مشتری نباید کمتر از هزینهٔ ارائه‌دهنده باشد.`,
    };
  return { pricing };
}

function parseProvider(name: string, value: unknown): ImportProvider | string {
  if (!isObject(value)) return `${name}: بلوک ارائه‌دهنده باید یک شیء باشد.`;
  const unknown = Object.keys(value).filter(
    (key) =>
      key !== "llm_pricing" &&
      !(LINK_FIELDS as readonly string[]).includes(key),
  );
  if (unknown.length > 0) return `${name}: فیلد ناشناخته ${unknown.join(", ")}`;
  const link = pick(
    value,
    LINK_FIELDS,
  ) as AiRegistryModelProviderLinkUpdateRequest;
  if (value.llm_pricing === undefined) return { name, link, pricing: null };
  const parsed = parsePricing(value.llm_pricing, name);
  return "error" in parsed
    ? parsed.error
    : { name, link, pricing: parsed.pricing };
}

/** Reads the same JSON the `update_models` fixtures use; nothing is sent to the server here. */
export function parseModelImport(text: string): ModelImportParse {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "این متن JSON معتبر نیست." };
  }
  if (!isObject(data) || !isObject(data.model) || !isObject(data.providers)) {
    return {
      ok: false,
      error: "JSON باید دو بخش model و providers داشته باشد.",
    };
  }
  const { modes, modes_supported: supported, ...rest } = data.model;
  const unknown = Object.keys(rest).filter(
    (key) => !(MODEL_FIELDS as readonly string[]).includes(key),
  );
  if (unknown.length > 0)
    return { ok: false, error: `model: فیلد ناشناخته ${unknown.join(", ")}` };
  if (typeof rest.name !== "string" || typeof rest.model_owner !== "string") {
    return { ok: false, error: "model.name و model.model_owner الزامی است." };
  }
  if (isObject(rest.meta) && rest.meta.official_llm_pricing != null) {
    const officialError = parseRates(
      rest.meta.official_llm_pricing,
      "model.meta.official_llm_pricing",
    );
    if (officialError) return { ok: false, error: officialError };
  }
  const providerNames = Object.keys(data.providers);
  if (providerNames.length === 0) {
    return { ok: false, error: "حداقل یک ارائه‌دهنده در providers لازم است." };
  }
  const providers: ImportProvider[] = [];
  for (const name of providerNames) {
    const parsed = parseProvider(name, data.providers[name]);
    if (typeof parsed === "string") return { ok: false, error: parsed };
    providers.push(parsed);
  }
  const model = {
    ...pick(rest, MODEL_FIELDS),
    ...((modes ?? supported) ? { modes_supported: modes ?? supported } : {}),
  } as unknown as AiRegistryModelCreateRequest;
  return { ok: true, plan: { model, providers } };
}

/** What stops the plan from being applied with the UUIDs typed so far; null when it can run. */
export function importBlocker(
  plan: ModelImportPlan,
  modelUuid: string,
  providerUuids: Record<string, string>,
): string | null {
  if (modelUuid.trim() && !UUID_PATTERN.test(modelUuid.trim()))
    return "UUID مدل معتبر نیست.";
  for (const { name } of plan.providers) {
    if (!UUID_PATTERN.test((providerUuids[name] ?? "").trim()))
      return `UUID ارائه‌دهنده ${name} را وارد کنید.`;
  }
  return null;
}
