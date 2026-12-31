export interface JobCount {
  kind: string;
  state: string;
  count: number;
}

/** The states in the order that an operator looks at them. */
export const JOB_STATES = [
  "discarded",
  "retryable",
  "running",
  "available",
  "scheduled",
  "pending",
  "cancelled",
  "completed",
] as const;

export type JobState = (typeof JOB_STATES)[number];

export function totalsByState(counts: readonly JobCount[]) {
  const totals: Record<string, number> = {};
  for (const { state, count } of counts) {
    totals[state] = (totals[state] ?? 0) + count;
  }
  return totals;
}

export function kindsOf(counts: readonly JobCount[]) {
  return Array.from(new Set(counts.map((count) => count.kind))).sort();
}

/** What the server allows. A running job is left alone, as a provider may already be paid for it. */
export function actionsOf(state: string) {
  return {
    retry: ["retryable", "discarded", "cancelled"].includes(state),
    cancel: ["available", "retryable", "scheduled", "pending"].includes(state),
  };
}
