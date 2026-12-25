import { clipTimeOf } from "../../model/skips";
import type { Band } from "../../model/brand-apply";
import { captionPageBand } from "../../objects/caption/caption-painter";
import type { DesignObject } from "../../objects/registry";

/** How many of a caption's words are looked at: enough to see where its pages stand. */
const SAMPLES = 8;

/** Where the captions of a design stand on the canvas, from a few of their pages. */
export const captionBandsOf = (objects: readonly DesignObject[]): Band[] =>
  objects.flatMap((object) => {
    if (object.kind !== "caption") return [];
    const step = Math.max(1, Math.floor(object.words.length / SAMPLES));
    const offset = object.y - object.height / 2;
    return object.words
      .filter((_, index) => index % step === 0)
      .flatMap((word) => {
        const middle = (word.startMs + word.endMs) / 2000;
        const band = captionPageBand(object, clipTimeOf(object, middle));
        if (!band) return [];
        return [{ top: band.top + offset, bottom: band.bottom + offset }];
      });
  });
