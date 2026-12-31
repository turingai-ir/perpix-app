import { z } from "zod";

import { apiClient } from "@/shared/api";

const quotaSchema = z.object({
  /** null: the plan has no daily limit, so there is nothing to count down. */
  daily_limit: z.number().nullable(),
  used_today: z.number(),
  remaining: z.number().nullable(),
  /** The longest sound, in seconds, the plan allows; null when the plan puts no limit on the length. */
  max_duration_seconds: z.number().nullable().default(null),
  /** How to tell it; the backend decides when the end is "near", so the app holds no threshold of its own. */
  status: z.enum(["OK", "LOW", "LAST", "REACHED"]),
  resets_at: z.string().nullable(),
  /** Seconds of sound left in the last day and the last 30 days; null when the plan puts no limit on them. */
  daily_seconds_remaining: z.number().nullable().default(null),
  monthly_seconds_remaining: z.number().nullable().default(null),
});
export type TranscriptQuota = z.infer<typeof quotaSchema>;
export type QuotaStatus = TranscriptQuota["status"];

export const quotaKey = ["studio", "transcript-quota"] as const;

export const getTranscriptQuota = async (signal?: AbortSignal) => {
  const { data } = await apiClient.GET("/api/v1/studio/transcripts/quota", {
    signal,
  });
  return quotaSchema.parse(data);
};

const MINUTE_MS = 60_000;

/** Whether a sound is longer than the plan allows; a plan with no length limit allows any. */
export const exceedsMaxDuration = (
  seconds: number,
  maxSeconds: number | null | undefined,
): boolean => maxSeconds != null && seconds > maxSeconds;

/**
 * The minutes limit a sound does not fit in, or null when it fits both. The month is named first: waiting for
 * tomorrow does not help with it.
 */
export const minutesShortfall = (
  seconds: number,
  quota: Pick<
    TranscriptQuota,
    "daily_seconds_remaining" | "monthly_seconds_remaining"
  >,
): { period: "daily" | "monthly"; remaining: number } | null => {
  const windows = [
    ["monthly", quota.monthly_seconds_remaining],
    ["daily", quota.daily_seconds_remaining],
  ] as const;
  for (const [period, remaining] of windows) {
    // The server rounds a sound up to the next whole second.
    if (
      remaining !== null &&
      (remaining === 0 || Math.ceil(seconds) > remaining)
    )
      return { period, remaining };
  }
  return null;
};

/** Whole hours and minutes until a moment, rounded up to the minute so "0 minutes" is never said. */
export const timeUntil = (
  moment: string,
  now: number,
): { hours: number; minutes: number } => {
  const totalMinutes = Math.max(
    1,
    Math.ceil((Date.parse(moment) - now) / MINUTE_MS),
  );
  return {
    hours: Math.floor(totalMinutes / 60),
    minutes: totalMinutes % 60,
  };
};

/** Whether a moment falls on the same calendar day as another, in the device's own time zone. */
export const isSameDay = (moment: string, now: number): boolean =>
  new Date(moment).toDateString() === new Date(now).toDateString();

/** Whether the plan allows captioning a sound this long now; an unread quota blocks nothing, the server decides. */
export const quotaAllows = (
  quota: TranscriptQuota | undefined,
  seconds: number,
): boolean =>
  !quota ||
  (quota.status !== "REACHED" &&
    !exceedsMaxDuration(seconds, quota.max_duration_seconds) &&
    minutesShortfall(seconds, quota) === null);
