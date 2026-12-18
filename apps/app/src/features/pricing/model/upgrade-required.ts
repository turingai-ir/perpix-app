import type { OpenPricingFeatureOptions } from "./types";

const isCaptionScope = (scope: string): boolean =>
  scope.startsWith("studio:") ||
  scope.startsWith("caption:") ||
  scope.startsWith("transcript:");

type ParseUpgradeRequiredContext = {
  /** Fallback plan kind when the 426 payload omits `required_kind` (e.g. user is inside Studio). */
  defaultKind?: "core" | "caption";
};

/** What a 426 body asks the pricing sheet to show: the plan kind to sell and the scopes it must grant. */
export const parseUpgradeRequired = (
  body: unknown,
  context?: ParseUpgradeRequiredContext,
): OpenPricingFeatureOptions => {
  const outer =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};
  const record =
    typeof outer.detail === "object" && outer.detail !== null
      ? (outer.detail as Record<string, unknown>)
      : outer;
  const scopes = Array.isArray(record.required_scopes)
    ? record.required_scopes.filter(
        (scope): scope is string => typeof scope === "string",
      )
    : [];

  let kind: "core" | "caption";
  if (record.required_kind === "caption") {
    kind = "caption";
  } else if (record.required_kind === "core") {
    kind = "core";
  } else if (scopes.some(isCaptionScope)) {
    kind = "caption";
  } else {
    kind = context?.defaultKind ?? "core";
  }

  return {
    kind,
    requiredScopes: scopes,
  };
};

/** Studio transcript limits (daily count, monthly minutes) arrive as 429s; only a caption plan lifts them. */
const CAPTION_LIMIT_ERROR_CODES: readonly number[] = [1908, 1915];

export const isCaptionLimitError = (body: unknown): boolean =>
  typeof body === "object" &&
  body !== null &&
  CAPTION_LIMIT_ERROR_CODES.includes(
    (body as Record<string, unknown>).status_code as number,
  );
