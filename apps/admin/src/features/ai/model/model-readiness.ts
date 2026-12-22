import type { ModelsRow } from "./types";

export type ReadinessIssue =
  | "no_provider"
  | "providers_unavailable"
  | "unpriced";

type ReadinessInput = Pick<
  ModelsRow,
  | "is_llm"
  | "llm_priced"
  | "min_cost"
  | "active_provider_count"
  | "available_provider_count"
>;

/**
 * What stops a model from being sold right now. An empty list means ready.
 * An LLM is priced by its link token rates; a media model by its mode tiers.
 */
export function readinessIssues(row: ReadinessInput): ReadinessIssue[] {
  const issues: ReadinessIssue[] = [];
  if (row.active_provider_count === 0) issues.push("no_provider");
  else if (row.available_provider_count === 0)
    issues.push("providers_unavailable");
  const priced = row.is_llm ? row.llm_priced : row.min_cost != null;
  if (!priced) issues.push("unpriced");
  return issues;
}

export const READINESS_LABEL: Record<ReadinessIssue, string> = {
  no_provider: "بدون ارائه‌دهندهٔ فعال",
  providers_unavailable: "ارائه‌دهنده در دسترس نیست",
  unpriced: "قیمت‌گذاری نشده",
};
