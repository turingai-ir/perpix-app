import { useEffect, useRef, useState } from "react";

import type { CaptionWord } from "@perpix/caption-renderer";
import { toast } from "@perpix/ui/components/toast";

import { useAppTranslate } from "@/shared/hooks";
import type { CaptionHighlight } from "../caption-model";
import { fetchHighlights, type HighlightDensity } from "./highlights";
import { overlayWords } from "./overlay";

interface Caption {
  words: readonly CaptionWord[];
  highlight?: CaptionHighlight;
}

type Patch = { highlight: CaptionHighlight };

/** How many words are drawn as key words now: read from the words, so it is always true. */
export const keyWordCount = (words: readonly CaptionWord[]) =>
  words.filter((word) => word.emphasis === true).length;

/**
 * The switch and settings of "smart highlight". It only ever changes the caption's `highlight` layer. Turning it
 * on or changing the amount asks the server which words to pick; turning it off or hiding emojis is instant.
 */
export function useSmartHighlight(
  caption: Caption,
  onChange: (patch: Patch) => void,
) {
  const { t } = useAppTranslate();
  // The amount being asked for, until the answer is on the caption.
  const [asking, setAsking] = useState<HighlightDensity | null>(null);
  const running = useRef<AbortController | null>(null);
  const latest = useRef({ caption, onChange });
  useEffect(() => {
    latest.current = { caption, onChange };
  });
  useEffect(() => () => running.current?.abort(), []);

  const saved = caption.highlight;
  const density: HighlightDensity = asking ?? saved?.density ?? "medium";

  const patch = (change: Partial<CaptionHighlight>) => {
    const now = latest.current;
    now.onChange({
      highlight: { density: "medium", ...now.caption.highlight, ...change },
    });
  };

  const pick = async (amount: HighlightDensity) => {
    running.current?.abort();
    const controller = new AbortController();
    running.current = controller;
    setAsking(amount);
    try {
      const picks = await fetchHighlights(
        latest.current.caption.words,
        amount,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      const { words } = latest.current.caption;
      const startOf = (index: number) => words[index]?.startMs;
      patch({
        on: true,
        density: amount,
        picks: {
          keys: picks.keyIndices.flatMap((index) => startOf(index) ?? []),
          emojis: picks.emojis.flatMap(
            ({ index, emoji }): [number, string][] => {
              const start = startOf(index);
              return start === undefined ? [] : [[start, emoji]];
            },
          ),
        },
      });
    } catch {
      if (!controller.signal.aborted) {
        toast.error(t("features.studio.caption.highlight.failed"));
      }
    } finally {
      if (running.current === controller) setAsking(null);
    }
  };

  const setOn = (on: boolean) => {
    if (on) {
      void pick(density);
      return;
    }
    running.current?.abort();
    setAsking(null);
    patch({ on: false, picks: undefined });
  };

  return {
    on: saved?.on === true || asking !== null,
    setOn,
    density,
    setDensity: (amount: HighlightDensity) => void pick(amount),
    withEmojis: saved?.emojis ?? true,
    setWithEmojis: (emojis: boolean) => patch({ emojis }),
    working: asking !== null,
    count: keyWordCount(overlayWords(caption.words, saved)),
  };
}
