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
  status: z.enum(["OK", "LOW", "LAST", "REACHED", "NOT_INCLUDED"]),
  resets_at: z.string().nullable(),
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
