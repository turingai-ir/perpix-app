/** The text of one video as the sheet lists it: its words and the sounds with no word, in sentences. */
import type { CaptionWord } from "@perpix/caption-renderer";

import {
  soundsWithoutWords,
  suggestCuts,
} from "../../../model/speech-suggestions";
import type { SuggestionKind } from "../../../model/speech-suggestions";
import type { Span } from "../../../model/skips";
import {
  cutSpans,
  clipRange,
  isItemCut,
  itemsInClip,
  type Envelope,
  type TextItem,
} from "../../../model/word-cuts";
import type { VideoObject } from "../video-model";

export interface Heard {
  speech: readonly Span[];
  envelope: Envelope;
}

/** Words and sounds in time order. A cut nobody's word explains is a sound, so it can be put back. */
export const textItems = (
  words: readonly CaptionWord[],
  video: VideoObject,
  heard: Heard | undefined,
): TextItem[] => {
  const items: TextItem[] = words.map((word) => ({
    start: word.startMs / 1000,
    end: word.endMs / 1000,
    text: word.text,
  }));
  if (heard) items.push(...soundsWithoutWords(heard.speech, items));
  for (const [from, to] of video.cuts ?? []) {
    const explained = items.some((item) => isItemCut(item, [[from, to]]));
    if (!explained) items.push({ start: from, end: to, text: "" });
  }
  return items.sort((a, b) => a.start - b.start);
};

const ENDS_SENTENCE = /[.!?؟…]["'»)\]]*$/;
const STOP = 0.6;
/** A sentence with no punctuation and no stop is still broken up, to stay easy to read. */
const LONGEST = 24;

/** The indices in the clip, a sentence at a time. */
export const sentencesOf = (
  items: readonly TextItem[],
  video: VideoObject,
): number[][] => {
  const sentences: number[][] = [];
  let current: number[] = [];
  for (const index of itemsInClip(items, video)) {
    const before = items[current.at(-1) ?? -1];
    if (
      before &&
      (ENDS_SENTENCE.test(before.text) ||
        items[index]!.start - before.end >= STOP ||
        current.length >= LONGEST)
    ) {
      sentences.push(current);
      current = [];
    }
    current.push(index);
  }
  if (current.length > 0) sentences.push(current);
  return sentences;
};

export interface Offer {
  kind: SuggestionKind;
  indices: number[];
  /** There is no quiet moment to cut at. */
  unclean: boolean;
}

/** What could be cut from what is still heard. */
export const offersFor = (
  items: readonly TextItem[],
  video: VideoObject,
  envelope: Envelope | undefined,
): Offer[] => {
  const heard = itemsInClip(items, video).filter(
    (index) => !isItemCut(items[index]!, video.skips),
  );
  const words = heard.filter((index) => items[index]!.text);
  const found = [
    ...suggestCuts(words.map((index) => items[index]!)).map((offer) => ({
      kind: offer.kind,
      indices: offer.indices.map((at) => words[at]!),
    })),
    ...heard
      .filter((index) => !items[index]!.text)
      .map((index) => ({ kind: "sound" as const, indices: [index] })),
  ];
  return found.map((offer) => ({
    ...offer,
    unclean: cutSpans(
      items,
      new Set(offer.indices),
      clipRange(video),
      envelope ?? null,
    ).unclean,
  }));
};
