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

/**
 * "Smart highlight" of a caption: asks the server which words are key words, puts them on the caption and
 * remembers how it was, so the one run can be taken back.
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
  const [before, setBefore] = useState<Caption | null>(null);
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
      setBefore({ words: caption.words, template: caption.template });
      onChange({
        words: applyKeyWords(caption.words, keys),
        template: withKeyRole(caption.template),
      });
      if (keys.length === 0)
        toast.warning(t("features.studio.caption.highlight.none"));
    } catch {
      if (!controller.signal.aborted) {
        toast.error(t("features.studio.caption.highlight.failed"));
      }
    } finally {
      setWorking(false);
    }
  };

  const undo = () => {
    if (!before) return;
    onChange({ words: [...before.words], template: before.template });
    setBefore(null);
  };

  return { density, setDensity, working, run, undo, canUndo: before !== null };
}
