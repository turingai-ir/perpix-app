import { CheckIcon } from "@animateicons/react/lucide";

import { CaptionPreview } from "@perpix/caption-renderer/react";
import type { CaptionTemplate } from "@perpix/caption-renderer";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import type { CaptionPreset } from "../presets/preset";
import type { sampleOf } from "../caption-style";

export const PRESET_CARD_WIDTH = 152;
const PRESET_CARD_HEIGHT = 132;

interface PresetCardProps {
  preset: CaptionPreset;
  /** The caption's own template wearing this preset, so the card shows the caption's real text. */
  template: CaptionTemplate;
  sample: ReturnType<typeof sampleOf>;
  selected: boolean;
  onSelect: () => void;
}

/** One style: a live render of the caption's own words in it, its name, and a check when it is the one in use. */
export function PresetCard({
  preset,
  template,
  sample,
  selected,
  onSelect,
}: PresetCardProps) {
  const { t } = useAppTranslate();
  return (
    <li>
      <Card
        variant="subtle"
        padding="sm"
        interactive
        selected={selected}
        render={
          <button
            type="button"
            aria-label={preset.name}
            aria-pressed={selected}
          />
        }
        onClick={onSelect}
        className="relative w-full items-center gap-2"
      >
        <span className="flex w-full items-center justify-center rounded-control bg-muted/60 py-2">
          <span className="block overflow-hidden rounded-control">
            <CaptionPreview
              template={template}
              words={sample.words}
              timeMs={sample.timeMs}
              width={PRESET_CARD_WIDTH}
              height={PRESET_CARD_HEIGHT}
              mode="2d"
            />
          </span>
        </span>
        {selected ? (
          <span
            role="img"
            aria-label={t("features.studio.caption.selectedStyle")}
            className="absolute end-2 top-2 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
          >
            <CheckIcon aria-hidden className="size-3" />
          </span>
        ) : null}
        <Typography
          render={<bdi />}
          variant="footnote"
          weight={selected ? "semibold" : "medium"}
          truncate
          className="max-w-full"
        >
          {preset.name}
        </Typography>
      </Card>
    </li>
  );
}
