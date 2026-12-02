import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";

import { ToolbarButton } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import {
  TIME_STEP,
  formatTime,
  resizeClipEnd,
  moveClip,
  type Timing,
} from "../model/timeline";

const REPEAT_DELAY = 350;
const REPEAT_EVERY = 70;

interface NudgeButtonProps {
  label: string;
  onStep: () => void;
  children: React.ReactNode;
}

/** A button that steps once on press and keeps stepping while it is held, so a long distance is not a hundred taps. */
function NudgeButton({ label, onStep, children }: NudgeButtonProps) {
  const step = useRef(onStep);
  step.current = onStep;
  const timer = useRef<number>(0);
  const stop = () => window.clearTimeout(timer.current);
  useEffect(() => stop, []);

  const press = (event: React.PointerEvent<HTMLButtonElement>) => {
    // Keep the press even if the readout beside it changes width and moves the button under the finger.
    event.currentTarget.setPointerCapture(event.pointerId);
    step.current();
    const again = () => {
      step.current();
      timer.current = window.setTimeout(again, REPEAT_EVERY);
    };
    timer.current = window.setTimeout(again, REPEAT_DELAY);
  };

  return (
    <ToolbarButton
      aria-label={label}
      onPointerDown={press}
      onPointerUp={stop}
      onPointerCancel={stop}
      // Keyboard users get one step per key press.
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (!event.repeat) step.current();
        }
      }}
      onContextMenu={(event) => event.preventDefault()}
    >
      {children}
    </ToolbarButton>
  );
}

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
  const latest = useRef(timing);
  latest.current = timing;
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
