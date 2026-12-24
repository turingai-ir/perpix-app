import { useState } from "react";
import { SparklesIcon } from "@animateicons/react/lucide";

import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { Button } from "@perpix/ui/components/button";
import { DockAction } from "./dock-action";
import { ButtonGroup } from "@perpix/ui/components/button-group";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import {
  ANIMATION_PRESETS,
  DEFAULT_EFFECT_DURATION,
  type Animation,
} from "../model/animation/animation";
import type { DesignObject } from "../objects/registry";
import { AnimationPreview } from "./animation-preview";
import { ResponsivePanel } from "./responsive-panel";

/** The shape in the previews: artwork, the same in every theme. */
const PREVIEW_COLOR = "#8b5cf6";

interface AnimationPanelProps {
  object: DesignObject;
  /** Puts the object back with its new animation, as one step of the history. */
  onChange: (object: DesignObject) => void;
  /** Plays the object's clip from its start. */
  onPreview: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

/** The dock button of an object's entrance and exit, and the panel it opens. */
export function AnimationPanel({
  object,
  onChange,
  onPreview,
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: AnimationPanelProps) {
  const { t } = useAppTranslate();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = onOpenChange ?? setUncontrolledOpen;
  const [end, setEnd] = useState<keyof Animation>("in");

  const choose = (end: keyof Animation, preset: string | null) => {
    const animation = { ...object.animation };
    if (preset === null) delete animation[end];
    else {
      animation[end] = {
        preset: preset as (typeof ANIMATION_PRESETS)[number],
        duration: DEFAULT_EFFECT_DURATION,
        ease: "easeOut",
      };
    }
    onChange({ ...object, animation });
  };

  return (
    <>
      {hideTrigger ? null : (
        <DockAction
          icon={<SparklesIcon aria-hidden />}
          label={t("features.studio.animation.title")}
          active={open}
          onClick={() => setOpen(true)}
        />
      )}
      <ResponsivePanel
        open={open}
        onOpenChange={setOpen}
        detent="half"
        keepsCanvas
        title={t("features.studio.animation.title")}
        closeLabel={t("features.studio.close")}
        footer={
          <Button
            onClick={() => {
              setOpen(false);
              onPreview();
            }}
          >
            {t("features.studio.animation.preview")}
          </Button>
        }
      >
        <div className="flex flex-col gap-block">
          {/* Entrance and exit are one choice at a time, so the presets fit a half-height sheet without scrolling. */}
          <ButtonGroup
            variant="outline"
            aria-label={t("features.studio.animation.title")}
          >
            {(["in", "out"] as const).map((side) => (
              <Button
                key={side}
                variant={end === side ? "tinted" : "plain"}
                aria-pressed={end === side}
                className="flex-1"
                onClick={() => setEnd(side)}
              >
                {t(`features.studio.animation.${side}`)}
              </Button>
            ))}
          </ButtonGroup>
          {/* One row that scrolls sideways, as a phone's own pickers do. Each choice shows itself moving. */}
          <ScrollArea orientation="horizontal" className="-mx-inset-lg">
            <div className="flex w-max gap-1.5 px-inset-lg pt-1 pb-3">
              {[null, ...ANIMATION_PRESETS].map((preset) => {
                const selected =
                  (object.animation[end]?.preset ?? null) === preset;
                return (
                  <button
                    key={preset ?? "none"}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => choose(end, preset)}
                    className="flex w-20 shrink-0 flex-col items-center gap-1 rounded-control bg-muted/50 p-1.5 ring-1 ring-border transition-transform active:scale-95 aria-pressed:bg-primary/10 aria-pressed:ring-2 aria-pressed:ring-primary"
                  >
                    <AnimationPreview
                      end={end}
                      preset={preset}
                      color={PREVIEW_COLOR}
                    />
                    <Typography variant="caption" render={<span />}>
                      {preset === null
                        ? t("features.studio.animation.none")
                        : t(`features.studio.animation.presets.${preset}`)}
                    </Typography>
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </div>
      </ResponsivePanel>
    </>
  );
}
