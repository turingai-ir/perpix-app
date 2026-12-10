import { useRef, useState } from "react";

import type { CaptionTemplate, CaptionWord } from "@perpix/caption-renderer";
import { toast } from "@perpix/ui/components/toast";

import { useAppTranslate } from "@/shared/hooks";
import type { CaptionHighlight } from "../caption-model";
import { fetchKeyIndices, type HighlightDensity } from "./highlights";
import {
  applyKeyWords,
  canUndo,
  undoKeyWords,
  undoOf,
  withKeyRole,
  withoutAddedKeyRole,
} from "./key-words";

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
  const undo = canUndo(caption.words, caption.highlight?.undo)
    ? caption.highlight?.undo
    : undefined;

  const setDensity = (value: HighlightDensity) =>
    onChange({ highlight: { ...caption.highlight, density: value } });

  const run = async () => {
    running.current?.abort();
    const controller = new AbortController();
    running.current = controller;
    setWorking(true);
    try {
      const keys = await fetchKeyIndices(
        caption.words,
        density,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      const words = applyKeyWords(caption.words, keys);
      const template = withKeyRole(caption.template);
      onChange({
        words,
        template,
        highlight: {
          density,
          // A second run keeps the very first state to go back to, not the result of the run before.
          undo:
            undo === undefined
              ? undoOf(caption.words, words, template !== caption.template)
              : undoOf(
                  undoKeyWords(caption.words, undo),
                  words,
                  undo.addedKeyRole,
                ),
        },
      });
    } catch {
      if (!controller.signal.aborted) {
        toast.error(t("features.studio.caption.highlight.failed"));
      }
    } finally {
      setWorking(false);
    }
  };

  const takeBack = () => {
    if (!undo) return;
    onChange({
      words: undoKeyWords(caption.words, undo),
      template: undo.addedKeyRole
        ? withoutAddedKeyRole(caption.template)
        : caption.template,
      highlight: { density },
    });
  };

  return {
    density,
    setDensity,
    working,
    run,
    undo: takeBack,
    canUndo: undo !== undefined,
    count: keyWordCount(caption.words),
  };
}
