import { useState } from "react";
import { SparkleIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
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
}

/** The dock button of an object's entrance and exit, and the panel it opens. */
export function AnimationPanel({
  object,
  onChange,
  onPreview,
}: AnimationPanelProps) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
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
      <Button
        size="sm"
        variant={open ? "tinted" : "ghost"}
        shape="pill"
        className="shrink-0 gap-1"
        onClick={() => setOpen(true)}
      >
        <SparkleIcon aria-hidden />
        {t("features.studioV2.animation.title")}
      </Button>
      <ResponsivePanel
        open={open}
        onOpenChange={setOpen}
        detent="half"
        title={t("features.studioV2.animation.title")}
        closeLabel={t("features.studioV2.close")}
        footer={
          <Button
            onClick={() => {
              setOpen(false);
              onPreview();
            }}
          >
            {t("features.studioV2.animation.preview")}
          </Button>
        }
      >
        <div className="flex flex-col gap-block">
          {/* Entrance and exit are one choice at a time, so the presets fit a half-height sheet without scrolling. */}
          <ButtonGroup
            variant="outline"
            aria-label={t("features.studioV2.animation.title")}
          >
            {(["in", "out"] as const).map((side) => (
              <Button
                key={side}
                variant={end === side ? "tinted" : "plain"}
                aria-pressed={end === side}
                className="flex-1"
                onClick={() => setEnd(side)}
              >
                {t(`features.studioV2.animation.${side}`)}
              </Button>
            ))}
          </ButtonGroup>
          {/* One row that scrolls sideways, as a phone's own pickers do. Each choice shows itself moving. */}
          <div className="-mx-inset-lg flex thin-scrollbar gap-1.5 overflow-x-auto px-inset-lg pt-1 pb-2">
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
                      ? t("features.studioV2.animation.none")
                      : t(`features.studioV2.animation.presets.${preset}`)}
                  </Typography>
                </button>
              );
            })}
          </div>
        </div>
      </ResponsivePanel>
    </>
  );
}
