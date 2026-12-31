import { useLayoutEffect, useRef, useState } from "react";
import { ClockIcon, MinusIcon, PlusIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Slider } from "@perpix/ui/components/slider";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import {
  TIME_STEP,
  formatTime,
  moveClip,
  resizeClipEnd,
  roundTime,
  type Timing,
} from "../model/timeline";
import { DockAction } from "./dock-action";
import { NudgeButton } from "./nudge-button";
import { ResponsivePanel } from "./responsive-panel";

interface TimingPanelProps {
  timing: Timing;
  total: number;
  onChange: (timing: Timing) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

/**
 * Layer visibility timing panel with sliders, exact numeric readouts, tenth-of-a-second fine nudge
 * controls, and a one-tap "whole video" shortcut.
 */
export function TimingPanel({
  timing,
  total,
  onChange,
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: TimingPanelProps) {
  const { t } = useAppTranslate();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;
  const latest = useRef(timing);
  useLayoutEffect(() => {
    latest.current = timing;
  }, [timing]);
  const push = (next: Timing) => {
    latest.current = next;
    onChange(next);
  };

  const end = timing.start + timing.duration;
  const maxStart = Math.max(0, roundTime(total - timing.duration));
  const maxDuration = Math.max(TIME_STEP, roundTime(total - timing.start));
  const coversWhole = timing.duration >= total - TIME_STEP;
  const durationLabel = t("features.studio.timeline.timingSeconds", {
    seconds: formatCount(roundTime(timing.duration)),
  });

  return (
    <>
      {hideTrigger ? null : (
        <DockAction
          icon={<ClockIcon aria-hidden />}
          label={t("features.studio.timeline.timing")}
          active={open}
          onClick={() => setOpen(true)}
        />
      )}
      <ResponsivePanel
        open={open}
        onOpenChange={setOpen}
        detent="half"
        keepsCanvas
        title={t("features.studio.timeline.timing")}
        description={t("features.studio.timeline.timingDescription")}
        closeLabel={t("features.studio.close")}
        footer={
          <Button variant="tinted" onClick={() => setOpen(false)}>
            {t("features.studio.caption.done")}
          </Button>
        }
      >
        <div className="flex flex-col gap-block">
          <div className="flex items-center justify-between gap-3 rounded-card glass-flat px-inset py-3">
            <output
              dir="ltr"
              className="text-subhead font-semibold tabular-nums"
              aria-label={t("features.studio.timeline.span")}
            >
              {formatTime(timing.start)} → {formatTime(end)}
            </output>
            <Typography variant="footnote" tone="muted" numeric>
              {durationLabel}
            </Typography>
          </div>

          <div className="flex flex-col gap-group rounded-card glass-flat p-inset">
            <div className="flex items-center justify-between gap-2">
              <Typography variant="subhead" weight="medium">
                {t("features.studio.timeline.timingStart")}
              </Typography>
              <div className="flex items-center gap-2">
                <Typography
                  dir="ltr"
                  variant="footnote"
                  tone="muted"
                  numeric
                  className="min-w-12 text-end"
                >
                  {formatTime(timing.start)}
                </Typography>
                <fieldset className="flex items-center gap-1 border-0 p-0">
                  <legend className="sr-only">
                    {t("features.studio.timeline.timingStart")}
                  </legend>
                  <NudgeButton
                    label={t("features.studio.timeline.earlier")}
                    onStep={() =>
                      push(
                        moveClip(
                          latest.current,
                          latest.current.start - TIME_STEP,
                          total,
                        ),
                      )
                    }
                  >
                    <MinusIcon aria-hidden />
                  </NudgeButton>
                  <NudgeButton
                    label={t("features.studio.timeline.later")}
                    onStep={() =>
                      push(
                        moveClip(
                          latest.current,
                          latest.current.start + TIME_STEP,
                          total,
                        ),
                      )
                    }
                  >
                    <PlusIcon aria-hidden />
                  </NudgeButton>
                </fieldset>
              </div>
            </div>
            <Slider
              dir="ltr"
              aria-label={t("features.studio.timeline.timingStart")}
              min={0}
              max={Math.max(TIME_STEP, maxStart)}
              step={TIME_STEP}
              disabled={maxStart <= 0}
              value={timing.start}
              onValueChange={(value) => {
                const next = Array.isArray(value)
                  ? (value[0] ?? timing.start)
                  : value;
                push(moveClip(latest.current, next, total));
              }}
            />
            {coversWhole ? (
              <Typography variant="caption" tone="muted">
                {t("features.studio.timeline.timingFullHint")}
              </Typography>
            ) : null}
          </div>

          <div className="flex flex-col gap-group rounded-card glass-flat p-inset">
            <div className="flex items-center justify-between gap-2">
              <Typography variant="subhead" weight="medium">
                {t("features.studio.timeline.timingLength")}
              </Typography>
              <div className="flex items-center gap-2">
                <Typography
                  variant="footnote"
                  tone="muted"
                  numeric
                  className="min-w-12 text-end"
                >
                  {durationLabel}
                </Typography>
                <fieldset className="flex items-center gap-1 border-0 p-0">
                  <legend className="sr-only">
                    {t("features.studio.timeline.timingLength")}
                  </legend>
                  <NudgeButton
                    label={t("features.studio.timeline.shortenClip")}
                    onStep={() =>
                      push(
                        resizeClipEnd(
                          latest.current,
                          latest.current.start +
                            latest.current.duration -
                            TIME_STEP,
                          total,
                        ),
                      )
                    }
                  >
                    <MinusIcon aria-hidden />
                  </NudgeButton>
                  <NudgeButton
                    label={t("features.studio.timeline.lengthenClip")}
                    onStep={() =>
                      push(
                        resizeClipEnd(
                          latest.current,
                          latest.current.start +
                            latest.current.duration +
                            TIME_STEP,
                          total,
                        ),
                      )
                    }
                  >
                    <PlusIcon aria-hidden />
                  </NudgeButton>
                </fieldset>
              </div>
            </div>
            <Slider
              dir="ltr"
              aria-label={t("features.studio.timeline.timingLength")}
              min={TIME_STEP}
              max={maxDuration}
              step={TIME_STEP}
              value={Math.min(timing.duration, maxDuration)}
              onValueChange={(value) => {
                const next = Array.isArray(value)
                  ? (value[0] ?? timing.duration)
                  : value;
                push(resizeClipEnd(latest.current, timing.start + next, total));
              }}
            />
            {!coversWhole ? (
              <Button
                size="xs"
                shape="pill"
                variant="subtle"
                className="self-start"
                onClick={() => push({ start: 0, duration: total })}
              >
                {t("features.studio.timeline.timingWholeVideo")}
              </Button>
            ) : null}
          </div>
        </div>
      </ResponsivePanel>
    </>
  );
}
