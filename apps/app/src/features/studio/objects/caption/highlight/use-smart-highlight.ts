import { useRef, useState } from "react";

import type { CaptionTemplate, CaptionWord } from "@perpix/caption-renderer";
import { toast } from "@perpix/ui/components/toast";

import { useAppTranslate } from "@/shared/hooks";
import { fetchKeyIndices, type HighlightDensity } from "./highlights";
import { applyKeyWords, withKeyRole } from "./key-words";

interface Caption {
  id: string;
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
 * What a caption remembers of its highlight while the app is open, so closing and opening the panel again shows the
 * same amount and the same "undo". Kept by caption, outside the panel which is gone once it is closed.
 */
const remembered = new Map<
  string,
  { density: HighlightDensity; run: Run | null }
>();

/** How many words of the caption are drawn as key words now: read from the words, so it is always true. */
export const keyWordCount = (words: readonly CaptionWord[]) =>
  words.filter((word) => word.emphasis === true).length;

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
  const saved = remembered.get(caption.id);
  const [density, setDensityState] = useState<HighlightDensity>(
    saved?.density ?? "medium",
  );
  const [working, setWorking] = useState(false);
  const [lastRun, setLastRunState] = useState<Run | null>(saved?.run ?? null);

  const remember = (next: { density?: HighlightDensity; run?: Run | null }) => {
    const current = remembered.get(caption.id) ?? {
      density: "medium" as HighlightDensity,
      run: null,
    };
    remembered.set(caption.id, { ...current, ...next });
  };
  const setDensity = (value: HighlightDensity) => {
    setDensityState(value);
    remember({ density: value });
  };
  const setLastRun = (run: Run | null) => {
    setLastRunState(run);
    remember({ run });
  };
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

  return {
    density,
    setDensity,
    working,
    run,
    undo,
    canUndo: current !== null,
    count: keyWordCount(caption.words),
  };
}
