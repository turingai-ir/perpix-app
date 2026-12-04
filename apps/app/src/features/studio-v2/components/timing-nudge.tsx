import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { useLayoutEffect, useRef } from "react";

import { useAppTranslate } from "@/shared/hooks";
import {
  TIME_STEP,
  formatTime,
  resizeClipEnd,
  moveClip,
  type Timing,
} from "../model/timeline";
import { NudgeButton } from "./nudge-button";

interface TimingNudgeProps {
  timing: Timing;
  total: number;
  onChange: (timing: Timing) => void;
}

/**
 * Tenth-of-a-second steps for the selected clip, where a fingertip is too coarse to drag to the exact moment.
 * It shows the exact start and end beside the buttons.
 */
export function TimingNudge({ timing, total, onChange }: TimingNudgeProps) {
  const { t } = useAppTranslate();
  // The held buttons step from the latest timing, which `push` moves on before the next render brings it.
  const latest = useRef(timing);
  useLayoutEffect(() => {
    latest.current = timing;
  }, [timing]);
  const push = (next: Timing) => {
    latest.current = next;
    onChange(next);
  };
  const end = timing.start + timing.duration;

  return (
    <>
      <NudgeButton
        label={t("features.studioV2.timeline.earlier")}
        onStep={() =>
          push(
            moveClip(latest.current, latest.current.start - TIME_STEP, total),
          )
        }
      >
        <MinusIcon aria-hidden />
      </NudgeButton>
      <output
        className="min-w-20 text-center text-xs tabular-nums"
        aria-label={t("features.studioV2.timeline.span")}
      >
        {formatTime(timing.start)} ← {formatTime(end)}
      </output>
      <NudgeButton
        label={t("features.studioV2.timeline.later")}
        onStep={() =>
          push(
            moveClip(latest.current, latest.current.start + TIME_STEP, total),
          )
        }
      >
        <PlusIcon aria-hidden />
      </NudgeButton>
      <NudgeButton
        label={t("features.studioV2.timeline.shortenClip")}
        onStep={() =>
          push(
            resizeClipEnd(
              latest.current,
              latest.current.start + latest.current.duration - TIME_STEP,
              total,
            ),
          )
        }
      >
        <MinusIcon aria-hidden />
      </NudgeButton>
      <NudgeButton
        label={t("features.studioV2.timeline.lengthenClip")}
        onStep={() =>
          push(
            resizeClipEnd(
              latest.current,
              latest.current.start + latest.current.duration + TIME_STEP,
              total,
            ),
          )
        }
      >
        <PlusIcon aria-hidden />
      </NudgeButton>
    </>
  );
}
