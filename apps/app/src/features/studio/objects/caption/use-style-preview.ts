import { useEffect, useEffectEvent } from "react";

import type { Playhead } from "../../hooks/use-playhead";
import type { CaptionObject } from "./caption-model";
import { previewRange } from "./preview-range";

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * While a caption's style is chosen, plays one sentence of it over and over on the canvas, without sound. With
 * reduced motion it only goes to that sentence, so the caption is in view either way.
 */
export function useStylePreview(
  playhead: Playhead,
  caption: CaptionObject | undefined,
  /** Whether the canvas can be seen beside the panel. */
  enabled: boolean,
) {
  const start = useEffectEvent(() => {
    const range = caption && previewRange(caption, playhead.time);
    if (!range) return;
    if (reducedMotion()) {
      playhead.pause();
      // Not its first moment, when the words may still be coming in.
      playhead.seek((range.start + range.end) / 2);
    } else playhead.playLoop(range);
  });

  const id = enabled ? caption?.id : undefined;
  useEffect(() => {
    if (!id) return;
    start();
    return playhead.stopLoop;
  }, [id, playhead]);
}
