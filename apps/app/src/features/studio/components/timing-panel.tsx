import { useLayoutEffect, useRef, useState } from "react";
import { ClockIcon, MinusIcon, PlusIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import {
  TIME_STEP,
  formatTime,
  moveClip,
  resizeClipEnd,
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
 * Precise tenth-of-a-second timing controls inside a compact half-sheet so the bottom bar stays
 * uncluttered on phones while keeping the timeline visible above.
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
        title={t("features.studio.timeline.timing")}
        closeLabel={t("features.studio.close")}
        footer={
          <Button variant="subtle" onClick={() => setOpen(false)}>
            {t("features.studio.close")}
          </Button>
        }
      >
        <div className="flex flex-col gap-block">
          <output
            className="rounded-control bg-muted/50 px-3 py-2 text-center text-subhead font-medium tabular-nums"
            aria-label={t("features.studio.timeline.span")}
          >
            {formatTime(timing.start)} ← {formatTime(end)}
          </output>
          <div className="flex items-center justify-between gap-3">
            <Typography variant="subhead" weight="medium">
              {t("features.studio.timeline.timingStart")}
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
          <div className="flex items-center justify-between gap-3">
            <Typography variant="subhead" weight="medium">
              {t("features.studio.timeline.timingLength")}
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
      </ResponsivePanel>
    </>
  );
}
