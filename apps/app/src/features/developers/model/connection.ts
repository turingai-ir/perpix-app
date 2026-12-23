const DAY_MS = 24 * 60 * 60 * 1000;
const ACTIVE_WITHIN_MS = 7 * DAY_MS;
const EXPIRY_NOTICE_MS = 7 * DAY_MS;

export type ConnectionState =
  | "capped"
  | "expiring"
  | "unused"
  | "active"
  | "idle";

export interface ConnectionFacts {
  created_at: string;
  expires_at: string;
  last_used_at?: string | null;
  daily_limit_usdmicro?: number | null;
  monthly_limit_usdmicro?: number | null;
  /** Spend in micro-dollars; null while unknown. */
  today: number | null;
  month: number | null;
}

const reached = (spent: number | null, limit: number | null | undefined) =>
  Boolean(limit && spent !== null && spent >= limit);

/** The one thing worth saying about a connection: what stops it first, then whether it is in use. */
export function connectionState(
  connection: ConnectionFacts,
  now: number,
): ConnectionState {
  if (
    reached(connection.today, connection.daily_limit_usdmicro) ||
    reached(connection.month, connection.monthly_limit_usdmicro)
  ) {
    return "capped";
  }
  const expires = Date.parse(connection.expires_at);
  // A key made for a few days is not "about to expire" from the start.
  const notice = Math.min(
    EXPIRY_NOTICE_MS,
    (expires - Date.parse(connection.created_at)) / 4,
  );
  if (expires - now <= notice) return "expiring";
  if (!connection.last_used_at) return "unused";
  const quietFor = now - Date.parse(connection.last_used_at);
  return quietFor <= ACTIVE_WITHIN_MS ? "active" : "idle";
}

/** The limit to show progress against: the daily one, or the monthly one when there is no daily limit. */
export function mainLimit(connection: ConnectionFacts) {
  if (connection.daily_limit_usdmicro) {
    return {
      period: "today" as const,
      spent: connection.today,
      limit: connection.daily_limit_usdmicro,
    };
  }
  if (connection.monthly_limit_usdmicro) {
    return {
      period: "month" as const,
      spent: connection.month,
      limit: connection.monthly_limit_usdmicro,
    };
  }
  return { period: "today" as const, spent: connection.today, limit: null };
}

const needsAttention = (state: ConnectionState) =>
  state === "capped" || state === "expiring";

/** Stopped or expiring first, then the most recently used. */
export function sortConnections<T extends ConnectionFacts>(
  connections: readonly T[],
  now: number,
): T[] {
  const lastTouch = (c: T) => Date.parse(c.last_used_at ?? c.created_at);
  return [...connections].sort((a, b) => {
    const urgency =
      Number(needsAttention(connectionState(b, now))) -
      Number(needsAttention(connectionState(a, now)));
    return urgency || lastTouch(b) - lastTouch(a);
  });
}

/** "2 minutes ago", as the largest whole unit. */
export function timeAgo(iso: string, now: number, language: string): string {
  const minutes = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
  const format = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
  if (minutes < 60) return format.format(-minutes, "minute");
  if (minutes < 24 * 60)
    return format.format(-Math.round(minutes / 60), "hour");
  return format.format(-Math.round(minutes / (24 * 60)), "day");
}

/** Below this an agent is likely to stop within its next few requests. */
export const LOW_BALANCE_USDMICRO = 500_000;
