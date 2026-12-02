import { useState } from "react";
import { SparkleIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import {
  ANIMATION_PRESETS,
  DEFAULT_EFFECT_DURATION,
  type Animation,
} from "../model/animation/animation";
import type { DesignObject } from "../objects/registry";
import { ResponsivePanel } from "./responsive-panel";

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
        size="icon-sm"
        variant={open ? "tinted" : "subtle"}
        shape="pill"
        aria-label={t("features.studioV2.animation.title")}
        onClick={() => setOpen(true)}
      >
        <SparkleIcon aria-hidden />
      </Button>
      <ResponsivePanel
        open={open}
        onOpenChange={setOpen}
        title={t("features.studioV2.animation.title")}
        closeLabel={t("features.studioV2.close")}
        footer={
          <>
            <Button variant="subtle" onClick={() => setOpen(false)}>
              {t("features.studioV2.close")}
            </Button>
            <Button
              onClick={() => {
                setOpen(false);
                onPreview();
              }}
            >
              {t("features.studioV2.animation.preview")}
            </Button>
          </>
        }
      >
        {(["in", "out"] as const).map((end) => (
          <fieldset key={end} className="flex flex-col gap-2">
            <legend className="text-caption text-muted-foreground">
              {t(`features.studioV2.animation.${end}`)}
            </legend>
            <div className="flex flex-wrap gap-2">
              {[null, ...ANIMATION_PRESETS].map((preset) => {
                const selected =
                  (object.animation[end]?.preset ?? null) === preset;
                return (
                  <Button
                    key={preset ?? "none"}
                    size="sm"
                    variant={selected ? "tinted" : "subtle"}
                    aria-pressed={selected}
                    onClick={() => choose(end, preset)}
                  >
                    {preset === null
                      ? t("features.studioV2.animation.none")
                      : t(`features.studioV2.animation.presets.${preset}`)}
                  </Button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </ResponsivePanel>
    </>
  );
}
