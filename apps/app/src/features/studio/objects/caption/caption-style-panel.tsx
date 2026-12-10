import { useId, useMemo, useState } from "react";
import {
  NotebookPenIcon,
  SearchIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";

import { CaptionPreview } from "@perpix/caption-renderer/react";
import { type Anchor, type CaptionTemplate } from "@perpix/caption-renderer";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { ButtonGroup } from "@perpix/ui/components/button-group";
import { Card } from "@perpix/ui/components/card";
import { Input } from "@perpix/ui/components/input";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { Switch } from "@perpix/ui/components/switch";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { CaptionFontPicker } from "./caption-font-picker";
import { HIGHLIGHT_DENSITIES } from "./highlight/highlights";
import { useSmartHighlight } from "./highlight/use-smart-highlight";
import { usePresets } from "./presets/use-presets";
import type { CaptionPreset } from "./presets/preset";
import { ResponsivePanel } from "../../components/responsive-panel";
import type { CaptionObject } from "./caption-model";
import {
  sampleOf,
  withFont,
  withAnchor,
  withPreset,
  withSafeZone,
  withWordsPerPage,
} from "./caption-style";

const CARD_HEIGHT = 112;
const CARD_WIDTH = 112;
const ANCHORS: Anchor[] = ["top", "middle", "bottom"];
const WORDS_PER_PAGE_CHOICES = [1, 2, 3, 4, 5, 6];

interface StyleCardProps {
  preset: CaptionPreset;
  template: CaptionTemplate;
  sample: ReturnType<typeof sampleOf>;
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
    <li className="shrink-0 snap-start">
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
        className="w-32 items-center gap-2"
      >
        <span className="flex w-full items-center justify-center rounded-control bg-muted/60 py-2">
          <span className="block overflow-hidden rounded-control">
            <CaptionPreview
              template={template}
              words={sample.words}
              timeMs={sample.timeMs}
              width={width}
              height={CARD_HEIGHT}
              mode="2d"
            />
          </span>
        </span>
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

interface CaptionStylePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  object: CaptionObject;
  canvas?: { width: number; height: number };
  subtitle?: string;
  onEditWords?: () => void;
  onChange: (patch: Partial<CaptionObject>) => void;
}

/**
 * Live caption style picker: opens as a half-sheet on phones so the video canvas remains
 * visible above while tapping presets, positions, and social safe-zone toggles.
 */
export function CaptionStylePanel({
  open,
  onOpenChange,
  object,
  canvas,
  subtitle,
  onEditWords,
  onChange,
}: CaptionStylePanelProps) {
  const { t } = useAppTranslate();
  const presets = usePresets();
  const safeZoneId = useId();
  const highlight = useSmartHighlight(object, onChange);
  const [query, setQuery] = useState("");
  const sample = useMemo(
    () => (open ? sampleOf(object.words) : { words: [], timeMs: 0 }),
    [open, object.words],
  );
  const needle = query.trim().toLowerCase();
  const allGroups = open
    ? [
        {
          title: t("features.studio.caption.systemStyles"),
          items: presets.data?.system ?? [],
        },
        {
          title: t("features.studio.caption.myStyles"),
          items: presets.data?.mine ?? [],
        },
      ].filter((group) => group.items.length > 0)
    : [];
  const totalStyles = allGroups.reduce(
    (sum, group) => sum + group.items.length,
    0,
  );
  const groups = needle
    ? allGroups
        .map((group) => ({
          ...group,
          items: group.items.filter((preset) =>
            preset.name.toLowerCase().includes(needle),
          ),
        }))
        .filter((group) => group.items.length > 0)
    : allGroups;

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      detent="tall"
      size="lg"
      title={t("features.studio.caption.styleTitle")}
      description={subtitle}
      closeLabel={t("features.studio.close")}
      footer={
        <div className="flex w-full items-center justify-end gap-2">
          {onEditWords ? (
            <Button variant="outline" onClick={onEditWords}>
              <NotebookPenIcon aria-hidden />
              {t("features.studio.caption.editWordsAction")}
            </Button>
          ) : null}
          <Button variant="brand" onClick={() => onOpenChange(false)}>
            {t("features.studio.caption.done")}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-block">
        <div className="flex items-center gap-2.5 rounded-card border border-border/50 bg-muted/40 px-inset py-2.5">
          <Badge variant="brand" size="sm" className="shrink-0 gap-1">
            <SparklesIcon className="size-3" aria-hidden />
            {t("features.studio.caption.aiBadge")}
          </Badge>
          <Typography variant="footnote" tone="muted" className="min-w-0">
            {t("features.studio.caption.styleAiHint")}
          </Typography>
        </div>
        {open ? (
          <CaptionFontPicker
            family={object.template.base.font.family}
            onSelect={(family) =>
              onChange({ template: withFont(object.template, family) })
            }
          />
        ) : null}
        {presets.isPending ? (
          <Skeleton
            className="h-28"
            aria-label={t("features.studio.styles.loading")}
          />
        ) : null}
        {presets.isError ? (
          <output className="flex items-center gap-group">
            <Typography variant="subhead">
              {t("features.studio.styles.loadError")}
            </Typography>
            <Button variant="outline" onClick={() => void presets.refetch()}>
              {t("features.studio.styles.retry")}
            </Button>
          </output>
        ) : null}
        {allGroups.length > 0 ? (
          <div className="flex flex-col gap-group">
            <h3 className="text-subhead font-semibold">
              {t("features.studio.caption.systemStyles")}
            </h3>
            {totalStyles > 3 ? (
              <Input
                size="sm"
                variant="glass"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("features.studio.caption.searchStyles")}
                aria-label={t("features.studio.caption.searchStyles")}
                startIcon={<SearchIcon aria-hidden />}
                clearable
                onClear={() => setQuery("")}
                clearLabel={t("features.studio.caption.clearSearch")}
              />
            ) : null}
            {needle && groups.length === 0 ? (
              <Typography variant="footnote" tone="muted">
                {t("features.studio.caption.noStylesFound")}
              </Typography>
            ) : null}
            {groups.map(({ title, items }, index) => (
              <section
                key={title}
                aria-label={title}
                className="flex flex-col gap-group"
              >
                {index > 0 ? (
                  <h4 className="text-subhead font-semibold">{title}</h4>
                ) : null}
                <ul className="-mx-inset flex thin-scrollbar snap-x snap-mandatory gap-group overflow-x-auto px-inset pt-1.5 pb-2.5 sm:mx-0 sm:px-1.5">
                  {items.map((preset) => (
                    <StyleCard
                      key={preset.uuid}
                      preset={preset}
                      template={withPreset(object.template, preset.config)}
                      sample={sample}
                      width={CARD_WIDTH}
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
          </div>
        ) : null}
        <div className="divide-y divide-border/50 rounded-card border border-border/50 bg-muted/40">
          <section
            aria-label={t("features.studio.caption.position")}
            className="flex flex-wrap items-center justify-between gap-group p-inset"
          >
            <h3 className="text-subhead font-medium">
              {t("features.studio.caption.position")}
            </h3>
            <ButtonGroup
              variant="outline"
              aria-label={t("features.studio.caption.position")}
            >
              {ANCHORS.map((anchor) => (
                <Button
                  key={anchor}
                  size="sm"
                  variant={
                    object.template.layout.anchor === anchor
                      ? "tinted"
                      : "plain"
                  }
                  aria-pressed={object.template.layout.anchor === anchor}
                  onClick={() =>
                    onChange({
                      template: withAnchor(object.template, anchor),
                      ...(canvas
                        ? { x: canvas.width / 2, y: canvas.height / 2 }
                        : {}),
                    })
                  }
                >
                  {t(`features.studio.caption.anchors.${anchor}`)}
                </Button>
              ))}
            </ButtonGroup>
          </section>
          <section
            aria-label={t("features.studio.caption.highlight.title")}
            className="flex flex-col gap-group p-inset"
          >
            <span className="min-w-0">
              <h3 className="block text-subhead font-medium">
                {t("features.studio.caption.highlight.title")}
              </h3>
              <Typography
                render={<span />}
                variant="footnote"
                tone="muted"
                className="block"
              >
                {t("features.studio.caption.highlight.hint")}
              </Typography>
            </span>
            <ButtonGroup
              variant="outline"
              aria-label={t("features.studio.caption.highlight.density")}
            >
              {HIGHLIGHT_DENSITIES.map((density) => (
                <Button
                  key={density}
                  size="sm"
                  variant={highlight.density === density ? "tinted" : "plain"}
                  aria-pressed={highlight.density === density}
                  disabled={highlight.working}
                  onClick={() => highlight.setDensity(density)}
                >
                  {t(`features.studio.caption.highlight.densities.${density}`)}
                </Button>
              ))}
            </ButtonGroup>
            <div className="flex gap-group">
              <Button
                variant="tinted"
                className="flex-1"
                loading={highlight.working}
                disabled={object.words.length === 0}
                onClick={() => void highlight.run()}
              >
                {t("features.studio.caption.highlight.run")}
              </Button>
              {highlight.canUndo ? (
                <Button variant="outline" onClick={highlight.undo}>
                  {t("features.studio.caption.highlight.undo")}
                </Button>
              ) : null}
            </div>
          </section>
          <section
            aria-label={t("features.studio.caption.wordsPerPage")}
            className="flex flex-wrap items-center justify-between gap-group p-inset"
          >
            <h3 className="text-subhead font-medium">
              {t("features.studio.caption.wordsPerPage")}
            </h3>
            <ButtonGroup
              variant="outline"
              aria-label={t("features.studio.caption.wordsPerPage")}
            >
              {WORDS_PER_PAGE_CHOICES.map((count) => (
                <Button
                  key={count}
                  size="sm"
                  variant={
                    object.template.layout.wordsPerPage === count
                      ? "tinted"
                      : "plain"
                  }
                  aria-pressed={object.template.layout.wordsPerPage === count}
                  onClick={() =>
                    onChange({
                      template: withWordsPerPage(object.template, count),
                    })
                  }
                >
                  {count}
                </Button>
              ))}
            </ButtonGroup>
          </section>
          <label
            htmlFor={safeZoneId}
            className="flex cursor-pointer items-center justify-between gap-group p-inset"
          >
            <span className="min-w-0 flex-1">
              <Typography
                render={<span />}
                variant="subhead"
                weight="medium"
                className="block"
              >
                {t("features.studio.caption.safeZone")}
              </Typography>
              <Typography
                render={<span />}
                variant="footnote"
                tone="muted"
                className="block"
              >
                {t("features.studio.caption.safeZoneHint")}
              </Typography>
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
      </div>
    </ResponsivePanel>
  );
}
