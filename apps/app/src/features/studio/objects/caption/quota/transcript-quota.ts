import { z } from "zod";

import { apiClient } from "@/shared/api";

const quotaSchema = z.object({
  daily_limit: z.number(),
  used_today: z.number(),
  remaining: z.number(),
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
