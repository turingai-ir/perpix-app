import { useImperativeHandle, useState, type Ref } from "react";

import { useAppTranslate } from "@/shared/hooks";
import { toPersianDigits } from "@/shared/utils/persian-format";
import { formatTime } from "../model/timeline";

/** What a gesture is setting right now: the span of a clip, or the length of the design. */
type ReadoutValue =
  | { start: number; end: number; length: number }
  | { length: number; start?: undefined; end?: undefined };

export interface ReadoutHandle {
  /** Shows the values, or hides them with null. */
  show: (value: ReadoutValue | null) => void;
}

/**
 * The exact numbers of what a finger or a pointer is dragging, so that placing something to a tenth of a second
 * is not a guess under a fingertip. It sits on the ruler, above where the hand is. It renders on its own, so a
 * drag never renders the timeline for it.
 */
export function GestureReadout({ handle }: { handle: Ref<ReadoutHandle> }) {
  const { t } = useAppTranslate();
  const [value, setValue] = useState<ReadoutValue | null>(null);
  useImperativeHandle(handle, () => ({ show: setValue }), []);

  if (!value) return null;
  const length = toPersianDigits(value.length.toFixed(1).replace(".", "٫"));

  return (
    <div className="pointer-events-none absolute inset-x-0 top-1 z-10 flex justify-center">
      <output className="rounded-full glass-flat px-3 py-0.5 text-caption text-foreground tabular-nums">
        {value.start === undefined
          ? t("features.studio.timeline.readoutLength", { length })
          : t("features.studio.timeline.readoutSpan", {
              start: formatTime(value.start),
              end: formatTime(value.end),
              length,
            })}
      </output>
    </div>
  );
}
