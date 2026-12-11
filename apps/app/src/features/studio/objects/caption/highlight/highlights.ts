import { z } from "zod";

import { DEFAULT_PAUSE_MS, type CaptionWord } from "@perpix/caption-renderer";

import { apiClient } from "@/shared/api";

export const HIGHLIGHT_DENSITIES = ["low", "medium", "high"] as const;
export type HighlightDensity = (typeof HIGHLIGHT_DENSITIES)[number];

const responseSchema = z.object({ key_indices: z.array(z.number().int()) });

/** The positions of the words worth the key style, found by the server so every app picks the same ones. */
export const fetchKeyIndices = async (
  words: readonly CaptionWord[],
  density: HighlightDensity,
  signal?: AbortSignal,
) => {
  const { data } = await apiClient.POST("/api/v1/studio/words/highlights", {
    body: {
      words: words.map(({ text, startMs, endMs }) => ({
        text,
        start_ms: Math.max(0, Math.round(startMs)),
        end_ms: Math.max(0, Math.round(endMs)),
      })),
      density,
      pause_ms: DEFAULT_PAUSE_MS,
    },
    signal,
  });
  return responseSchema.parse(data).key_indices;
};
