import { z } from "zod";

import type { CaptionWord } from "@perpix/caption-renderer";

import type { SchemaStudioTranscriptLanguage } from "@/shared/api";

const transcriptSummarySchema = z.object({
  uuid: z.string(),
  file_uuid: z.string(),
  status: z.enum(["PROCESSING", "COMPLETED", "FAILED"]),
  /** An operator is checking the words before they are released. */
  in_review: z.boolean().default(false),
  language: z.string().nullable(),
  duration_ms: z.number().nullable(),
  failure_message: z.string().nullable(),
  created_at: z.string(),
  expire_at: z.string(),
});

const transcriptWordSchema = z.object({
  text: z.string(),
  start_ms: z.number(),
  end_ms: z.number(),
  speaker: z.string().nullable(),
  emoji: z.string().nullish(),
});

/** A heard word as a caption word, in the video's time; `shiftMs` is where the sent audio starts in the video. */
export const captionWordOf = (
  word: z.infer<typeof transcriptWordSchema>,
  shiftMs: number,
): CaptionWord => ({
  text: word.text,
  startMs: word.start_ms + shiftMs,
  endMs: word.end_ms + shiftMs,
  ...(word.emoji ? { hint: { text: word.text, emoji: word.emoji } } : {}),
});

export const transcriptSchema = transcriptSummarySchema.extend({
  words: z.array(transcriptWordSchema),
  text: z.string(),
});
export type Transcript = z.infer<typeof transcriptSchema>;

/** How often a transcript that is still being made is read again. */
export const TRANSCRIPT_POLL_MS = 3_000;

export const SPEECH_LANGUAGES = [
  "auto",
  "en",
  "fa",
] as const satisfies readonly SchemaStudioTranscriptLanguage[];
