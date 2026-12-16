import type { OpenPricingFeatureOptions } from "./types";

/** What a 426 body asks the pricing sheet to show: the plan kind to sell and the scopes it must grant. */
export const parseUpgradeRequired = (
  body: unknown,
): OpenPricingFeatureOptions => {
  const record =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};
  const scopes = Array.isArray(record.required_scopes)
    ? record.required_scopes.filter(
        (scope): scope is string => typeof scope === "string",
      )
    : [];

  return {
    kind: record.required_kind === "caption" ? "caption" : "core",
    requiredScopes: scopes,
  };
};
