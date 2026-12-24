import { CheckIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { useAppTranslate } from "@/shared/hooks";
import {
  BACKGROUND_COLORS,
  BACKGROUND_GRADIENTS,
  backgroundCss,
  sameBackground,
  type Background,
} from "../model/background";
import { ResponsivePanel } from "./responsive-panel";

interface BackgroundPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  background: Background;
  /** With a `key`, a run of changes from the colour picker is undone as one step. */
  onChange: (background: Background, key?: string) => void;
}

function Swatch({
  background,
  selected,
  label,
  onPick,
}: {
  background: Background;
  selected: boolean;
  label: string;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      onClick={onPick}
      {...iconAnimationProps()}
      className="relative flex aspect-square items-center justify-center rounded-control shadow-inner ring-1 ring-border transition-transform active:scale-95 aria-pressed:ring-2 aria-pressed:ring-primary"
      style={{ background: backgroundCss(background) }}
    >
      {selected ? (
        <CheckIcon
          className="rounded-full bg-background/80 p-0.5 text-foreground"
          aria-hidden
        />
      ) : null}
    </button>
  );
}

/**
 * The design's background: a colour or a blend picked with one tap, or any colour from the picker. A pick shows on
 * the canvas at once; the panel stays open to try another.
 */
export function BackgroundPanel({
  open,
  onOpenChange,
  background,
  onChange,
}: BackgroundPanelProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.background.${name}`);
  const current =
    background.kind === "color" ? background.color : background.from;

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      title={key("title")}
      closeLabel={t("features.studio.close")}
      footer={
        <Button variant="subtle" onClick={() => onOpenChange(false)}>
          {t("features.studio.close")}
        </Button>
      }
    >
      <div className="flex flex-col gap-block">
        <h3 className="text-headline font-semibold">{key("colors")}</h3>
        <div className="grid grid-cols-8 gap-1.5">
          {BACKGROUND_COLORS.map((color) => {
            const choice: Background = { kind: "color", color };
            return (
              <Swatch
                key={color}
                background={choice}
                selected={sameBackground(choice, background)}
                label={color}
                onPick={() => onChange(choice)}
              />
            );
          })}
        </div>
        <label className="flex min-h-11 items-center justify-between gap-3">
          <Typography variant="subhead">{key("custom")}</Typography>
          <input
            type="color"
            value={current}
            className="h-10 w-16 cursor-pointer rounded-control focus-visible:ring-2 focus-visible:ring-ring"
            data-testid="background-color-input"
            onChange={(event) =>
              onChange(
                { kind: "color", color: event.target.value },
                "background:picker",
              )
            }
          />
        </label>
        <h3 className="text-headline font-semibold">{key("gradients")}</h3>
        <div className="grid grid-cols-8 gap-1.5">
          {BACKGROUND_GRADIENTS.map((gradient, index) => (
            <Swatch
              key={backgroundCss(gradient)}
              background={gradient}
              selected={sameBackground(gradient, background)}
              label={`${key("gradient")} ${index + 1}`}
              onPick={() => onChange(gradient)}
            />
          ))}
        </div>
      </div>
    </ResponsivePanel>
  );
}
