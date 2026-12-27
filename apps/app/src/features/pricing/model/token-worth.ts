import type { SchemaAiRegistryModelSummary } from "@/shared/api";

export interface ModelWorth {
  output: "IMAGE" | "VIDEO";
  modelName: string;
  /** How many it pays for even at the model's dearest settings, so the promise always holds. */
  count: number;
}

type PricedModel = Pick<
  SchemaAiRegistryModelSummary,
  "name" | "display_name" | "supported_outputs" | "max_cost"
>;

/** What an amount pays for: the cheapest allowed model of each kind, counted at its highest price. */
export function getTokenWorth(
  usdmicro: number,
  models: readonly PricedModel[],
  allowedNames?: readonly string[],
): ModelWorth[] {
  return (["IMAGE", "VIDEO"] as const).flatMap((output) => {
    const cheapest = models
      .filter(
        ({ name, supported_outputs, max_cost }) =>
          supported_outputs.includes(output) &&
          (max_cost ?? 0) > 0 &&
          (!allowedNames || allowedNames.includes(name)),
      )
      .sort((a, b) => (a.max_cost ?? 0) - (b.max_cost ?? 0))
      .at(0);
    const count = Math.floor(usdmicro / (cheapest?.max_cost ?? Infinity));
    return cheapest && count > 0
      ? [{ output, count, modelName: cheapest.display_name || cheapest.name }]
      : [];
  });
}
