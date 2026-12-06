import { useId, useMemo } from "react";

import { CaptionPreview } from "@perpix/caption-renderer/react";
import { type Anchor, type CaptionTemplate } from "@perpix/caption-renderer";
import { Button } from "@perpix/ui/components/button";
import { ButtonGroup } from "@perpix/ui/components/button-group";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { Switch } from "@perpix/ui/components/switch";
import { useAppTranslate } from "@/shared/hooks";
import { usePresets } from "./presets/use-presets";
import type { CaptionPreset } from "./presets/preset";
import { ResponsivePanel } from "../../components/responsive-panel";
import type { CaptionObject } from "./caption-model";
import {
  sampleOf,
  withAnchor,
  withPreset,
  withSafeZone,
} from "./caption-style";

const CARD_HEIGHT = 176;
const MIN_CARD_WIDTH = 112;
const MAX_CARD_WIDTH = 240;
const ANCHORS: Anchor[] = ["top", "middle", "bottom"];

interface StyleCardProps {
  preset: CaptionPreset;
  template: CaptionTemplate;
  sample: ReturnType<typeof sampleOf>;
  /** The card has the shape of the design, so a style is seen as it will look on it. */
  width: number;
  selected: boolean;
  onSelect: () => void;
}

function StyleCard({
  preset,
  template,
  sample,
  width,
  selected,
  onSelect,
}: StyleCardProps) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className="group gap-tight flex w-full cursor-pointer flex-col items-center rounded-card p-2 transition-colors hover:bg-muted/60 focus-visible:outline-ring aria-pressed:bg-primary/10"
      >
        <span className="flex w-full items-center justify-center rounded-control bg-linear-to-br from-muted to-background py-3 ring-1 ring-border group-aria-pressed:ring-2 group-aria-pressed:ring-primary">
          <span className="block overflow-hidden rounded-control">
            <CaptionPreview
              template={template}
              words={sample.words}
              timeMs={sample.timeMs}
              width={width}
              height={CARD_HEIGHT}
            />
          </span>
        </span>
        <bdi className="max-w-full truncate text-sm group-aria-pressed:font-semibold">
          {preset.name}
        </bdi>
      </button>
    </li>
  );
}

interface CaptionStylePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  object: CaptionObject;
  onChange: (patch: Partial<CaptionObject>) => void;
}

/** The look of a caption: a style from the gallery, where on the screen it sits, and the area social apps cover. */
export function CaptionStylePanel({
  open,
  onOpenChange,
  object,
  onChange,
}: CaptionStylePanelProps) {
  const { t } = useAppTranslate();
  const presets = usePresets();
  const safeZoneId = useId();
  const cardWidth = Math.round(
    Math.min(
      MAX_CARD_WIDTH,
      Math.max(MIN_CARD_WIDTH, (CARD_HEIGHT * object.width) / object.height),
    ),
  );
  const sample = useMemo(() => sampleOf(object.words), [object.words]);
  const groups = [
    {
      title: t("features.studio.caption.systemStyles"),
      items: presets.data?.system ?? [],
    },
    {
      title: t("features.studio.caption.myStyles"),
      items: presets.data?.mine ?? [],
    },
  ].filter((group) => group.items.length > 0);

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title={t("features.studio.caption.styleTitle")}
      closeLabel={t("features.studio.close")}
      footer={
        <Button onClick={() => onOpenChange(false)}>
          {t("features.studio.caption.done")}
        </Button>
      }
    >
      <div className="flex flex-col gap-block">
        {presets.isPending ? (
          <Skeleton
            className="h-24"
            aria-label={t("features.studio.styles.loading")}
          />
        ) : null}
        {presets.isError ? (
          <div role="status" className="flex items-center gap-group">
            <p>{t("features.studio.styles.loadError")}</p>
            <Button variant="outline" onClick={() => void presets.refetch()}>
              {t("features.studio.styles.retry")}
            </Button>
          </div>
        ) : null}
        {groups.map(({ title, items }) => (
          <section
            key={title}
            aria-label={title}
            className="flex flex-col gap-group"
          >
            <h3 className="text-sm font-semibold">{title}</h3>
            <ul className="grid grid-cols-2 gap-group sm:grid-cols-3">
              {items.map((preset) => (
                <StyleCard
                  key={preset.uuid}
                  preset={preset}
                  // What a pick would make of this caption, with its position and safe area kept.
                  template={withPreset(object.template, preset.config)}
                  sample={sample}
                  width={cardWidth}
                  selected={object.preset === preset.uuid}
                  onSelect={() =>
                    onChange({
                      preset: preset.uuid,
                      template: withPreset(object.template, preset.config),
                    })
                  }
                />
              ))}
            </ul>
          </section>
        ))}
        <section
          aria-label={t("features.studio.caption.position")}
          className="flex flex-col gap-group"
        >
          <h3 className="text-sm font-semibold">
            {t("features.studio.caption.position")}
          </h3>
          <ButtonGroup
            variant="outline"
            aria-label={t("features.studio.caption.position")}
          >
            {ANCHORS.map((anchor) => (
              <Button
                key={anchor}
                variant={
                  object.template.layout.anchor === anchor ? "tinted" : "plain"
                }
                aria-pressed={object.template.layout.anchor === anchor}
                onClick={() =>
                  onChange({ template: withAnchor(object.template, anchor) })
                }
              >
                {t(`features.studio.caption.anchors.${anchor}`)}
              </Button>
            ))}
          </ButtonGroup>
        </section>
        <label
          htmlFor={safeZoneId}
          className="flex items-center justify-between gap-group"
        >
          <span>
            <span className="block text-sm font-semibold">
              {t("features.studio.caption.safeZone")}
            </span>
            <span className="block text-xs text-muted-foreground">
              {t("features.studio.caption.safeZoneHint")}
            </span>
          </span>
          <Switch
            id={safeZoneId}
            checked={object.template.layout.safeZone === "reels"}
            onCheckedChange={(reels) =>
              onChange({ template: withSafeZone(object.template, reels) })
            }
          />
        </label>
      </div>
    </ResponsivePanel>
  );
}
