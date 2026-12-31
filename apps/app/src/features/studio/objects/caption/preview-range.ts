import type { TimeRange } from "../../hooks/use-playhead";
import { clipTimeOf } from "../../model/skips";
import type { CaptionObject } from "./caption-model";

/** A silence this long between two words ends the sentence. */
const PAUSE_MS = 700;
/** The longest and shortest part that is worth repeating while a style is chosen, in seconds. */
const LONGEST = 5;
const SHORTEST = 1.5;
/** How long the last word stays in view before the part starts over, in seconds. */
const TAIL = 0.3;

/**
 * The sentence of a caption to repeat while its style is chosen, in the design's time: the one being shown at
 * `time`, else the next one, else the first. Null when none of its words fall inside the clip.
 */
export function previewRange(
  caption: Pick<
    CaptionObject,
    "words" | "start" | "duration" | "offset" | "skips"
  >,
  time: number,
): TimeRange | null {
  const clipEnd = caption.start + caption.duration;
  const sentences: TimeRange[] = [];
  let lastEndMs = -Infinity;
  for (const word of caption.words) {
    const start = clipTimeOf(caption, word.startMs / 1000);
    const end = clipTimeOf(caption, word.endMs / 1000);
    // A word in what the video leaves out takes no time.
    if (end <= caption.start || start >= clipEnd || end <= start) continue;
    const current = sentences.at(-1);
    if (
      current &&
      word.startMs - lastEndMs < PAUSE_MS &&
      end - current.start <= LONGEST
    ) {
      current.end = end;
    } else {
      sentences.push({ start: Math.max(start, caption.start), end });
    }
    lastEndMs = word.endMs;
  }
  const chosen =
    sentences.find((sentence) => sentence.end > time) ?? sentences[0];
  if (!chosen) return null;
  return {
    start: chosen.start,
    end: Math.min(
      Math.max(chosen.end + TAIL, chosen.start + SHORTEST),
      clipEnd,
    ),
  };
}
