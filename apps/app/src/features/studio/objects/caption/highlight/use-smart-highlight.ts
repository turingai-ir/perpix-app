import { useRef, useState } from "react";

import type { CaptionTemplate, CaptionWord } from "@perpix/caption-renderer";
import { toast } from "@perpix/ui/components/toast";

import { useAppTranslate } from "@/shared/hooks";
import { fetchKeyIndices, type HighlightDensity } from "./highlights";
import { applyKeyWords, withKeyRole } from "./key-words";

interface Caption {
  words: readonly CaptionWord[];
  template: CaptionTemplate;
}

interface Run {
  /** How many words were made key words. */
  count: number;
  /** The caption as it was before, to take the run back. */
  before: Caption;
  /** The words as the run left them: once the user changes them the run can no longer be taken back. */
  after: readonly CaptionWord[];
}

const sameWords = (a: readonly CaptionWord[], b: readonly CaptionWord[]) =>
  a.length === b.length &&
  a.every((word, index) => {
    const other = b[index];
    return (
      other !== undefined &&
      word.text === other.text &&
      word.startMs === other.startMs &&
      word.endMs === other.endMs &&
      word.emphasis === other.emphasis &&
      word.role === other.role
    );
  });

/**
 * "Smart highlight" of a caption: asks the server which words are key words and puts them on the caption.
 * The last run is remembered so it can be taken back, for as long as the words are as it left them.
 */
export function useSmartHighlight(
  caption: Caption,
  onChange: (patch: {
    words: CaptionWord[];
    template: CaptionTemplate;
  }) => void,
) {
  const { t } = useAppTranslate();
  const [density, setDensity] = useState<HighlightDensity>("medium");
  const [working, setWorking] = useState(false);
  const [lastRun, setLastRun] = useState<Run | null>(null);
  const running = useRef<AbortController | null>(null);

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
      setLastRun({
        count: keys.length,
        before: { words: caption.words, template: caption.template },
        after: words,
      });
      onChange({ words, template: withKeyRole(caption.template) });
    } catch {
      if (!controller.signal.aborted) {
        toast.error(t("features.studio.caption.highlight.failed"));
      }
    } finally {
      setWorking(false);
    }
  };

  const current =
    lastRun && sameWords(lastRun.after, caption.words) ? lastRun : null;

  const undo = () => {
    if (!current) return;
    onChange({
      words: [...current.before.words],
      template: current.before.template,
    });
    setLastRun(null);
  };

  return { density, setDensity, working, run, undo, result: current };
}
