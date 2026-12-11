import type { CaptionWord } from "@perpix/caption-renderer";

import { apiClient } from "@/shared/api";
import { downloadBlob } from "../../services/deliver-export";

/** How the server cuts the words into subtitles: its own defaults, which the API type asks to be sent. */
const SUBTITLE_LIMITS = {
  min_word_ms: 50,
  max_chars_per_line: 42,
  max_lines: 2,
  max_cue_seconds: 7,
} as const;

/** The subtitle files of the words as they are now, made by the server so every app gets the same ones. */
export const fetchSubtitleFiles = async (
  words: readonly CaptionWord[],
  signal?: AbortSignal,
) => {
  const { data } = await apiClient.POST("/api/v1/studio/words/subtitles", {
    body: {
      words: words.map(({ text, startMs, endMs, speaker }) => ({
        text,
        start_ms: Math.max(0, Math.round(startMs)),
        end_ms: Math.max(0, Math.round(endMs)),
        ...(speaker === undefined ? {} : { speaker }),
      })),
      ...SUBTITLE_LIMITS,
    },
    signal,
  });
  if (!data) throw new Error("no subtitle files");
  return data;
};

/** A UTF-8 mark first, so a Persian subtitle file opens right in players and editors that guess the encoding. */
const BOM = "﻿";

/** Downloads the words as an SRT file, the one every video player and editor takes. */
export const downloadSrt = async (
  words: readonly CaptionWord[],
  name = "subtitles",
) => {
  const { srt } = await fetchSubtitleFiles(words);
  downloadBlob(
    new Blob([BOM, srt], { type: "application/x-subrip;charset=utf-8" }),
    `${name}.srt`,
  );
};
