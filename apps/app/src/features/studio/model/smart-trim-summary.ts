import type { Offer } from "../objects/video/text-edit/text-items";
import type { VideoObject } from "../objects/video/video-model";
import { composeSkips, planPauses, type PauseLevel } from "./pauses";
import type { Span } from "./skips";
import type { SuggestionKind } from "./speech-suggestions";
import { MIN_DURATION, roundTime } from "./timeline";
import { cutItems, type Envelope, type TextItem } from "./word-cuts";

/** Videos at or above this length (seconds) promote full transcript cutting alongside offer review. */
export const LONG_VIDEO_THRESHOLD = 60;

export interface SmartTrimSummary {
  before: number;
  after: number;
  saved: number;
  pauseCount: number;
  fillerCount: number;
  repeatCount: number;
  retakeCount: number;
  soundCount: number;
  /** Safe word/item indices applied together with pauses in the one-tap clean action. */
  autoIndices: number[];
  /** Resulting video if pauses and `autoIndices` are applied as a single undo step. */
  preview: VideoObject;
  /** Whether the combined cut would leave less than `MIN_DURATION`. */
  tooShort: boolean;
  /** Whether the selected pause plan is already applied and no new auto offers remain. */
  applied: boolean;
}

/** Only clean hesitation sounds are confident enough to apply automatically without review. */
export const isAutoOffer = (offer: {
  kind: SuggestionKind;
  unclean: boolean;
}): boolean => offer.kind === "filler" && !offer.unclean;

/** Combines pause trimming and safe transcript-based filler cuts into one previewable action. */
export function buildSmartTrimSummary({
  video,
  speech,
  level,
  items = [],
  offers = [],
  envelope = null,
}: {
  video: VideoObject;
  speech: readonly Span[];
  level: PauseLevel;
  items?: readonly TextItem[];
  offers?: readonly Offer[];
  envelope?: Envelope | null;
}): SmartTrimSummary {
  const pausePlan = planPauses(video, speech, level);
  const autoOffers = offers.filter(isAutoOffer);
  const autoIndices = autoOffers.flatMap((offer) => offer.indices);

  const withPauses = composeSkips(video, { pauses: pausePlan.skips });
  const preview =
    autoIndices.length > 0 && items.length > 0
      ? cutItems(withPauses, items, autoIndices, envelope)
      : withPauses;

  const before = pausePlan.before;
  const after = preview.duration;
  const saved = Math.max(0, roundTime(before - after));
  const countKind = (kind: SuggestionKind) =>
    offers.filter((offer) => offer.kind === kind).length;

  return {
    before,
    after,
    saved,
    pauseCount: pausePlan.skips.length,
    fillerCount: autoOffers.length,
    repeatCount: countKind("repeat"),
    retakeCount: countKind("retake"),
    soundCount: countKind("sound"),
    autoIndices,
    preview,
    tooShort: (pausePlan.skips.length > 0 || autoIndices.length > 0) && after < MIN_DURATION,
    applied: pausePlan.applied && autoIndices.length === 0,
  };
}
