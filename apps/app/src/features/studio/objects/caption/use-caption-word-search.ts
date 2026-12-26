import { useMemo, useState } from "react";

import { captionDirection, type CaptionWord } from "@perpix/caption-renderer";
import type { Span } from "../../model/skips";
import { audibleWords } from "./audible-words";
import type { CaptionHighlight } from "./caption-model";
import { phraseRanges } from "./caption-words";
import { overlayWords } from "./highlight/overlay";
import { normalizeSearch } from "./persian-cleanup";

/**
 * Derives display words (with smart-highlight overlay), audible set, reading
 * direction, and phrase-level search filtering for the caption word editor.
 */
export function useCaptionWordSearch(
  words: readonly CaptionWord[],
  highlight: CaptionHighlight | undefined,
  skips: readonly Span[] | undefined,
) {
  const [query, setQuery] = useState("");
  const phrases = useMemo(() => phraseRanges(words), [words]);
  const displayWords = useMemo(
    () => overlayWords(words, highlight),
    [words, highlight],
  );
  const direction = useMemo(
    () => captionDirection(words.map((item) => item.text)),
    [words],
  );
  const needle = normalizeSearch(query);
  const visiblePhrases = useMemo(() => {
    if (!needle) return phrases;
    return phrases.filter(({ from, to }) =>
      displayWords
        .slice(from, to)
        .some((item) => normalizeSearch(item.text).includes(needle)),
    );
  }, [phrases, displayWords, needle]);
  const heard = useMemo(
    () => new Set(audibleWords([...words], skips)),
    [words, skips],
  );

  return {
    query,
    setQuery,
    needle,
    displayWords,
    direction,
    visiblePhrases,
    heard,
  };
}
