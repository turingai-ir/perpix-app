/**
 * Cutting a video from its words. Times are seconds of the video's file. What is on screen in the text is a list of
 * items: the words, and the sounds that have no word. Whether an item is cut follows from its time alone, so it
 * stays right when the words are corrected or made again.
 */
import { composeSkips, mediaEndOf, pausesOf } from "./pauses";
import { subtractSpan, unionSpans, type Span } from "./skips";
import type { VideoObject } from "../objects/video/video-model";

export interface TextItem {
  start: number;
  end: number;
  /** A word's text; empty for a sound nobody wrote. */
  text: string;
}

/** The sound's loudness, in decibels, every `ENVELOPE_STEP` seconds from the start of the file. */
export type Envelope = ArrayLike<number>;
export const ENVELOPE_STEP = 0.01;

/** How much of the silence around a cut stays: after the word before it, and before the word after it. */
const KEEP_AFTER = 0.08;
const KEEP_BEFORE = 0.06;
/** How far an edge is moved to find a quiet moment, and how far into a kept word it may go. */
const SEARCH = 0.06;
const INTO_KEPT = 0.03;
/** An edge is unclean when it is this close to the speech's usual loudness and there is no silence to cut in. */
const LOUD_WITHIN = 14;

const middle = (item: TextItem) => (item.start + item.end) / 2;

/** Whether `item` is left out by `spans`: its middle is. */
export const isItemCut = (
  item: TextItem,
  spans: readonly Span[] | undefined,
): boolean => {
  const at = middle(item);
  return Boolean(spans?.some(([from, to]) => at >= from && at < to));
};

/** The part of its file a clip shows, cuts and all. */
export const clipRange = (video: VideoObject): Span => [
  video.offset,
  mediaEndOf(video),
];

/** The indices of the items inside the clip. */
export const itemsInClip = (
  items: readonly TextItem[],
  video: VideoObject,
): number[] => {
  const [from, to] = clipRange(video);
  return items.flatMap((item, index) =>
    middle(item) >= from && middle(item) <= to ? [index] : [],
  );
};

const medianLoudness = (
  items: readonly TextItem[],
  envelope: Envelope,
): number => {
  const values: number[] = [];
  for (const { start, end } of items) {
    const at = Math.round((start + end) / 2 / ENVELOPE_STEP);
    if (at < envelope.length) values.push(envelope[at]!);
  }
  values.sort((a, b) => a - b);
  return values[values.length >> 1] ?? 0;
};

/** The quietest moment between `low` and `high`, or `at` itself when the sound is not known there. */
const quietest = (
  envelope: Envelope,
  at: number,
  low: number,
  high: number,
): number => {
  let best = at;
  let level = Infinity;
  const first = Math.ceil(Math.max(0, low) / ENVELOPE_STEP - 1e-6);
  const last = Math.floor(high / ENVELOPE_STEP + 1e-6);
  for (let frame = first; frame <= last && frame < envelope.length; frame++) {
    // The middle of the frame; of two as quiet, the one nearer to where the words say.
    const time = (frame + 0.5) * ENVELOPE_STEP;
    const value = envelope[frame]! + Math.abs(time - at);
    if (value < level) {
      level = value;
      best = time;
    }
  }
  return Math.min(high, Math.max(low, best));
};

interface Edge {
  time: number;
  unclean: boolean;
}

/** One edge of a cut: `kept` is the word that stays on this side, `cut` the first one that goes. */
const edgeOf = (
  side: "from" | "to",
  cut: TextItem,
  kept: TextItem | undefined,
  clip: Span,
  envelope: Envelope | null,
  loud: number,
): Edge => {
  if (!kept)
    return { time: side === "from" ? clip[0] : clip[1], unclean: false };
  const gap = side === "from" ? cut.start - kept.end : kept.start - cut.end;
  let time: number;
  if (side === "from") {
    time = gap > 0 ? kept.end + Math.min(KEEP_AFTER, gap / 2) : cut.start;
  } else {
    time = gap > 0 ? kept.start - Math.min(KEEP_BEFORE, gap / 2) : kept.start;
  }
  if (!envelope?.length) return { time, unclean: false };
  const low =
    side === "from"
      ? Math.max(time - SEARCH, kept.end - INTO_KEPT)
      : Math.max(time - SEARCH, middle(cut));
  const high =
    side === "from"
      ? Math.min(time + SEARCH, middle(cut))
      : Math.min(time + SEARCH, kept.start + INTO_KEPT);
  const found = low < high ? quietest(envelope, time, low, high) : time;
  const heard = envelope[Math.floor(found / ENVELOPE_STEP)] ?? -100;
  return {
    time: found,
    unclean: gap < INTO_KEPT && heard > loud - LOUD_WITHIN,
  };
};

const round = (time: number) => Math.round(time * 1000) / 1000;

/**
 * What has to be left out for the items in `going` (indices into `items`, which are in time order) not to be heard:
 * one span for each run of them.
 */
export function cutSpans(
  items: readonly TextItem[],
  going: ReadonlySet<number>,
  clip: Span,
  envelope: Envelope | null = null,
): { spans: Span[]; unclean: boolean } {
  const loud = envelope?.length ? medianLoudness(items, envelope) : 0;
  const spans: Span[] = [];
  let unclean = false;
  for (let index = 0; index < items.length; index++) {
    if (!going.has(index)) continue;
    let last = index;
    while (going.has(last + 1)) last += 1;
    const before = items[index - 1];
    const after = items[last + 1];
    const from = edgeOf(
      "from",
      items[index]!,
      before && middle(before) >= clip[0] ? before : undefined,
      clip,
      envelope,
      loud,
    );
    const to = edgeOf(
      "to",
      items[last]!,
      after && middle(after) <= clip[1] ? after : undefined,
      clip,
      envelope,
      loud,
    );
    if (to.time > from.time) spans.push([round(from.time), round(to.time)]);
    unclean ||= from.unclean || to.unclean;
    index = last;
  }
  return { spans, unclean };
}

/** The video with the items `indices` cut as well. */
export function cutItems(
  video: VideoObject,
  items: readonly TextItem[],
  indices: readonly number[],
  envelope: Envelope | null = null,
): VideoObject {
  // What is cut or left out already joins the runs, so no sliver stays between an old cut and a new one.
  const gone = new Set(indices);
  items.forEach((item, index) => {
    if (isItemCut(item, video.skips)) gone.add(index);
  });
  const { spans } = cutSpans(items, gone, clipRange(video), envelope);
  const fresh = spans.filter(([from, to]) =>
    indices.some((index) => {
      const at = middle(items[index]!);
      return at >= from && at <= to;
    }),
  );
  return composeSkips(video, {
    cuts: unionSpans([...(video.cuts ?? []), ...fresh]),
  });
}

/** The video with the items `indices` back in it; what else was cut around them stays cut. */
export function restoreItems(
  video: VideoObject,
  items: readonly TextItem[],
  indices: readonly number[],
  envelope: Envelope | null = null,
): VideoObject {
  const back = new Set(indices);
  const stays = (index: number) =>
    !back.has(index) && !isItemCut(items[index]!, video.skips);
  const clip = clipRange(video);
  let cuts = video.cuts ?? [];
  let pauses = pausesOf(video);
  const again = new Set<number>();
  for (const index of indices) {
    let first = index;
    while (first > 0 && !stays(first - 1)) first -= 1;
    let last = index;
    while (last < items.length - 1 && !stays(last + 1)) last += 1;
    const hole: Span = [
      first > 0
        ? Math.min(items[first - 1]!.end, items[index]!.start)
        : clip[0],
      last < items.length - 1
        ? Math.max(items[last + 1]!.start, items[index]!.end)
        : clip[1],
    ];
    cuts = subtractSpan(cuts, hole);
    // A pause is taken back only where it is what hides the word.
    if (isItemCut(items[index]!, pauses)) pauses = subtractSpan(pauses, hole);
    for (let other = first; other <= last; other++) {
      if (!back.has(other) && isItemCut(items[other]!, video.cuts)) {
        again.add(other);
      }
    }
  }
  const { spans } = cutSpans(items, again, clip, envelope);
  return composeSkips(video, { cuts: unionSpans([...cuts, ...spans]), pauses });
}
