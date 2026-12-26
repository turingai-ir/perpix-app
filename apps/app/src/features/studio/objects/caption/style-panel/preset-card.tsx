import { useMemo, useRef, useState } from "react";
import { CheckIcon, Trash2Icon } from "@animateicons/react/lucide";

import {
  CaptionPreview,
  type CaptionPreviewHandle,
} from "@perpix/caption-renderer/react";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import type { CaptionPreset } from "../presets/preset";
import { previewTemplate, type sampleOf } from "../caption-style";
import { usePreviewClock } from "./use-preview-time";

export const PRESET_CARD_WIDTH = 152;
/** Taller render frame so 1080px-referenced fonts scale to readable portrait proportions, cropped at center. */
const PRESET_RENDER_HEIGHT = 220;

interface PresetCardProps {
  preset: CaptionPreset;
  sample: ReturnType<typeof sampleOf>;
  durationMs: number;
  selected: boolean;
  onSelect: () => void;
  onDelete?: () => void;
  deleteLabel?: string;
}

/** One style: a looping preview of the caption's own words in it, its name, and a check when it is the one in use. */
export function PresetCard({
  preset,
  sample,
  durationMs,
  selected,
  onSelect,
  onDelete,
  deleteLabel,
}: PresetCardProps) {
  const { t } = useAppTranslate();
  const itemRef = useRef<HTMLLIElement>(null);
  const previewRef = useRef<CaptionPreviewHandle>(null);
  const [hovered, setHovered] = useState(false);
  const template = useMemo(
    () => previewTemplate(preset.config),
    [preset.config],
  );
  usePreviewClock(itemRef, sample.timeMs, durationMs, hovered, (nextMs) => {
    previewRef.current?.setTime(nextMs);
  });
  return (
    <li ref={itemRef} className="relative">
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
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        className="relative w-full items-center gap-2"
      >
        <span className="flex w-full items-center justify-center rounded-control bg-muted/60 py-2">
          <span className="flex h-28 items-center justify-center overflow-hidden rounded-control">
            <CaptionPreview
              ref={previewRef}
              template={template}
              words={sample.words}
              timeMs={sample.timeMs}
              width={PRESET_CARD_WIDTH}
              height={PRESET_RENDER_HEIGHT}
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
      {onDelete ? (
        <Button
          type="button"
          size="icon-sm"
          variant="outline"
          shape="pill"
          aria-label={deleteLabel}
          onClick={onDelete}
          className="absolute start-2 top-2 size-7"
        >
          <Trash2Icon className="size-3.5" aria-hidden />
        </Button>
      ) : null}
    </li>
  );
}
