import { z } from "zod";

import { DEFAULT_PAUSE_MS, type CaptionWord } from "@perpix/caption-renderer";

import { apiClient } from "@/shared/api";

export const HIGHLIGHT_DENSITIES = ["low", "medium", "high"] as const;
export type HighlightDensity = (typeof HIGHLIGHT_DENSITIES)[number];

const responseSchema = z.object({
  key_indices: z.array(z.number().int()),
  emojis: z.array(z.object({ index: z.number().int(), emoji: z.string() })),
});

/** The words worth the key style and the ones that get an emoji, found by the server so every app picks the same ones. */
export const fetchHighlights = async (
  words: readonly CaptionWord[],
  density: HighlightDensity,
  signal?: AbortSignal,
) => {
  const { data } = await apiClient.POST("/api/v1/studio/words/highlights", {
    body: {
      words: words.map(({ text, startMs, endMs, hint }) => ({
        text,
        start_ms: Math.max(0, Math.round(startMs)),
        end_ms: Math.max(0, Math.round(endMs)),
        suggested_emoji: hint?.text === text ? hint.emoji : undefined,
      })),
      density,
      pause_ms: DEFAULT_PAUSE_MS,
      emojis: true,
    },
    signal,
  });
  const { key_indices: keyIndices, emojis } = responseSchema.parse(data);
  return { keyIndices, emojis };
};
