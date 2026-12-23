import { DEFAULT_KEY_EXPIRY_DAYS } from "./presets";

/** Daily caps offered for a new connection, in micro-dollars; null is no cap. */
export const DAILY_CAP_OPTIONS = [500_000, 1_000_000, 3_000_000, null] as const;
export type DailyCap = (typeof DAILY_CAP_OPTIONS)[number];

export const DEFAULT_DAILY_CAP = 1_000_000 satisfies DailyCap;

export interface ConnectionSettings {
  name: string;
  dailyCap: DailyCap;
  expiresInDays: number;
}

export function defaultConnectionSettings(
  toolLabel: string,
): ConnectionSettings {
  return {
    name: toolLabel,
    dailyCap: DEFAULT_DAILY_CAP,
    expiresInDays: DEFAULT_KEY_EXPIRY_DAYS,
  };
}

export const CONNECTION_POLL_MS = 3_000;
export const CONNECTION_WAIT_MS = 5 * 60_000;

export type ConnectionStatus = "waiting" | "connected" | "timeout";

/** The gateway stamps `last_used_at` as soon as it accepts a key, before any model answers. */
export function connectionStatus(
  lastUsedAt: string | null | undefined,
  waitedMs: number,
): ConnectionStatus {
  if (lastUsedAt) return "connected";
  return waitedMs >= CONNECTION_WAIT_MS ? "timeout" : "waiting";
}
