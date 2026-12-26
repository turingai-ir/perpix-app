/** The business flows worth a report of their own when an API call in them fails. */
const FLOW_PREFIXES: ReadonlyArray<readonly [string, string]> = [
  ["/api/v1/wallet", "wallet"],
  ["/api/v1/payment", "payment"],
  ["/api/v1/user/subscription", "subscription"],
  ["/api/v1/ai-task", "generation"],
  ["/api/v1/file-manager", "upload"],
  ["/api/v1/studio", "studio"],
  ["/api/v1/llm-gateway", "llm_gateway"],
  ["/api/v1/auth", "auth"],
];

/** Client errors that mean the customer is stuck, not that they mistyped something. */
const STUCK_STATUSES = new Set([402, 403, 409, 413, 429]);

/** The flow a route template belongs to, or null when it is not one we track. */
function flowOf(path: string): string | null {
  return FLOW_PREFIXES.find(([prefix]) => path.startsWith(prefix))?.[1] ?? null;
}

/** Server errors always count; of the client errors, only those that block the customer. */
function isReportableFailure(status: number): boolean {
  return status >= 500 || STUCK_STATUSES.has(status);
}

export { flowOf, isReportableFailure };
