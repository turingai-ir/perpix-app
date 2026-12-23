import type { SchemaLlmPublicModelResponse } from "@/shared/api";

/** Named in a command only until the model list has arrived. */
export const FALLBACK_MODEL = "claude-haiku-5-5";

type PricedModel = Pick<
  SchemaLlmPublicModelResponse,
  "public_id" | "customer_pricing"
>;

/** The model for a tool's small background jobs: they are many and simple, so the cheapest answer wins. */
export function cheapestModelId(
  models: readonly PricedModel[],
): string | undefined {
  return models.reduce<PricedModel | undefined>(
    (best, model) =>
      best && best.customer_pricing.output <= model.customer_pricing.output
        ? best
        : model,
    undefined,
  )?.public_id;
}
