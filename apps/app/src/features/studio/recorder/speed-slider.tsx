import { Slider } from "@perpix/ui/components/slider";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import { FASTEST, SLOWEST, SPEED_STEP } from "./prompter";

interface SpeedSliderProps {
  value: number;
  onChange: (wordsPerMinute: number) => void;
}

/** How fast the text moves, in words a minute. */
export function SpeedSlider({ value, onChange }: SpeedSliderProps) {
  const { t } = useAppTranslate();
  return (
    <div className="flex w-full flex-col gap-1">
      <div className="flex items-center justify-between gap-3">
        <Typography render={<span />} variant="subhead">
          {t("features.studio.recorder.speed")}
        </Typography>
        <Typography render={<span />} variant="footnote" tone="muted" numeric>
          {t("features.studio.recorder.speedValue", {
            count: formatCount(value),
          })}
        </Typography>
      </div>
      <Slider
        aria-label={t("features.studio.recorder.speed")}
        min={SLOWEST}
        max={FASTEST}
        step={SPEED_STEP}
        value={value}
        onValueChange={(next) => {
          const speed = Array.isArray(next) ? next[0] : next;
          if (typeof speed === "number") onChange(speed);
        }}
      />
    </div>
  );
}
