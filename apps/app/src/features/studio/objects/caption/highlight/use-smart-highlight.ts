import { useRef, useState } from "react";

import type { CaptionTemplate, CaptionWord } from "@perpix/caption-renderer";
import { toast } from "@perpix/ui/components/toast";

import { useAppTranslate } from "@/shared/hooks";
import type { CaptionHighlight } from "../caption-model";
import { highlightPatch, takeBackPatch } from "./apply-highlight";
import { fetchHighlights, type HighlightDensity } from "./highlights";
import { canUndo } from "./key-words";

interface Caption {
  words: readonly CaptionWord[];
  template: CaptionTemplate;
  highlight?: CaptionHighlight;
}

type Patch = Partial<{
  words: CaptionWord[];
  template: CaptionTemplate;
  highlight: CaptionHighlight;
}>;

/** How many words of the caption are drawn as key words now: read from the words, so it is always true. */
export const keyWordCount = (words: readonly CaptionWord[]) =>
  words.filter((word) => word.emphasis === true).length;

/**
 * "Smart highlight" of a caption: asks the server which words are key words and puts them on the caption.
 * The amount and the undo are kept on the caption itself, so they are there after closing the panel or reloading.
 */
export function useSmartHighlight(
  caption: Caption,
  onChange: (patch: Patch) => void,
) {
  const { t } = useAppTranslate();
  const [working, setWorking] = useState(false);
  const running = useRef<AbortController | null>(null);
  const density: HighlightDensity = caption.highlight?.density ?? "medium";
  const withEmojis = caption.highlight?.emojis ?? true;
  const undo = canUndo(caption.words, caption.highlight?.undo)
    ? caption.highlight?.undo
    : undefined;

  const setDensity = (value: HighlightDensity) =>
    onChange({ highlight: { ...caption.highlight, density: value } });

  const setWithEmojis = (value: boolean) =>
    onChange({ highlight: { ...caption.highlight, density, emojis: value } });

  const run = async () => {
    running.current?.abort();
    const controller = new AbortController();
    running.current = controller;
    setWorking(true);
    try {
      const picks = await fetchHighlights(
        caption.words,
        density,
        withEmojis,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      onChange(highlightPatch(caption, picks, density));
    } catch {
      if (!controller.signal.aborted) {
        toast.error(t("features.studio.caption.highlight.failed"));
      }
    } finally {
      setWorking(false);
    }
  };

  const takeBack = () => {
    if (undo) onChange(takeBackPatch(caption, undo));
  };

  return {
    density,
    setDensity,
    withEmojis,
    setWithEmojis,
    working,
    run,
    undo: takeBack,
    canUndo: undo !== undefined,
    count: keyWordCount(caption.words),
  };
}
