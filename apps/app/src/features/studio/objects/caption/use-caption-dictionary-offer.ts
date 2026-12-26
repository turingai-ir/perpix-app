import { useEffect, useRef, useState, type RefObject } from "react";

import type { CaptionWord } from "@perpix/caption-renderer";
import { wordCorrections } from "./dictionary/corrections";
import { suggestTerms, type TermSuggestion } from "./dictionary/dictionary";

/**
 * Captures word text when the editor opens and asks the dictionary service for
 * reusable terms after the user finishes editing.
 */
export function useCaptionDictionaryOffer(
  open: boolean,
  latest: RefObject<readonly CaptionWord[]>,
) {
  const [suggestions, setSuggestions] = useState<TermSuggestion[]>([]);
  const opened = useRef<string[]>([]);

  useEffect(() => {
    if (open) opened.current = latest.current.map((item) => item.text);
  }, [open, latest]);

  const offerTerms = async () => {
    const corrections = wordCorrections(
      opened.current,
      latest.current.map((item) => item.text),
    );
    opened.current = latest.current.map((item) => item.text);
    if (corrections.length === 0) return;
    try {
      setSuggestions(await suggestTerms(corrections));
    } catch {
      setSuggestions([]);
    }
  };

  return {
    suggestions,
    clearSuggestions: () => setSuggestions([]),
    offerTerms,
  };
}
