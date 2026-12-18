import { useEffect, useMemo, useState } from "react";
import { BookmarkPlusIcon, SearchIcon } from "@animateicons/react/lucide";

import { sampleDurationMs, type PresetTag } from "@perpix/caption-renderer";
import { Button } from "@perpix/ui/components/button";
import { Chip, ChipGroup } from "@perpix/ui/components/chip";
import { Input } from "@perpix/ui/components/input";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { toast } from "@perpix/ui/components/toast";
import { Typography } from "@perpix/ui/components/typography";
import type { SchemaCaptionTemplateInput } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import type { CaptionObject } from "../caption-model";
import { sampleOf, withPreset } from "../caption-style";
import { BUILT_IN_PRESETS } from "../presets/built-in";
import { usePresetActions, usePresets } from "../presets/use-presets";
import { ensureStudioFontsLoaded } from "../studio-fonts";
import { groupPresets, presetCategories } from "./filter-presets";
import { PresetCard } from "./preset-card";

const SEARCH_FROM = 6;
/** The chip that shows every style; no category has this key. */
const ALL = "all";

const GROUP_TITLES = {
  ready: "readyStyles",
  system: "systemStyles",
  mine: "myStyles",
} as const;

interface TemplatesTabProps {
  object: CaptionObject;
  onChange: (patch: Partial<CaptionObject>) => void;
}

/** The style gallery: groups of live previews of this caption's words, with a search once there are many. */
export function TemplatesTab({ object, onChange }: TemplatesTabProps) {
  const { t } = useAppTranslate();
  const presets = usePresets();
  const presetActions = usePresetActions();
  const [query, setQuery] = useState("");
  const [presetName, setPresetName] = useState("");
  const [tag, setTag] = useState<PresetTag | null>(null);
  // Some styles draw with the built-in sample fonts; a card drawn before they load would show a fallback.
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    void ensureStudioFontsLoaded()
      .catch(() => undefined)
      .then(() => setFontsReady(true));
  }, []);
  const sample = useMemo(() => sampleOf(object.words), [object.words]);
  const durationMs = useMemo(
    () => sampleDurationMs(sample.words),
    [sample.words],
  );
  const all = groupPresets(presets.data, "", BUILT_IN_PRESETS);
  const total = all.reduce((sum, group) => sum + group.items.length, 0);
  const groups = groupPresets(presets.data, query, BUILT_IN_PRESETS, tag);
  const categories = presetCategories(BUILT_IN_PRESETS);

  const saveCurrentStyle = async () => {
    const name = presetName.trim();
    if (!name) return;
    try {
      const saved = await presetActions.save.mutateAsync({
        name,
        config: object.template as unknown as SchemaCaptionTemplateInput,
      });
      setPresetName("");
      if (saved) onChange({ preset: saved.uuid });
      toast.success(t("features.studio.caption.presetSaved"));
    } catch {
      toast.error(t("features.studio.caption.presetSaveFailed"));
    }
  };

  const removePreset = async (uuid: string) => {
    try {
      await presetActions.remove.mutateAsync(uuid);
      if (object.preset === uuid) onChange({ preset: undefined });
      toast.success(t("features.studio.caption.presetDeleted"));
    } catch {
      toast.error(t("features.studio.caption.presetDeleteFailed"));
    }
  };

  return (
    <div
      className="flex flex-col gap-group"
      aria-busy={presets.isPending || !fontsReady}
    >
      <form
        className="flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void saveCurrentStyle();
        }}
      >
        <Input
          size="sm"
          variant="glass"
          maxLength={64}
          value={presetName}
          onChange={(event) => setPresetName(event.target.value)}
          placeholder={t("features.studio.caption.savePresetPlaceholder")}
          aria-label={t("features.studio.caption.savePresetPlaceholder")}
        />
        <Button
          type="submit"
          size="sm"
          variant="outline"
          disabled={!presetName.trim()}
          loading={presetActions.save.isPending}
          className="shrink-0 gap-1.5"
        >
          <BookmarkPlusIcon className="size-3.5" aria-hidden />
          {t("features.studio.caption.savePresetAction")}
        </Button>
      </form>
      {presets.isPending || !fontsReady ? (
        <Skeleton
          className="h-36"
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
      {total >= SEARCH_FROM ? (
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
      {categories.length > 1 ? (
        <ChipGroup
          type="single"
          scrollable
          value={tag ?? ALL}
          onValueChange={(value) => {
            const next = Array.isArray(value) ? value[0] : value;
            const picked = categories.find((c) => c.tag === next);
            setTag(picked ? picked.tag : null);
          }}
          aria-label={t("features.studio.caption.categoriesLabel")}
        >
          <Chip value={ALL} size="sm" showCheckIcon={false} count={total}>
            {t("features.studio.caption.categories.all")}
          </Chip>
          {categories.map(({ tag: key, count }) => (
            <Chip
              key={key}
              value={key}
              size="sm"
              showCheckIcon={false}
              count={count}
            >
              {t(`features.studio.caption.categories.${key}`)}
            </Chip>
          ))}
        </ChipGroup>
      ) : null}
      {(query.trim() || tag) && groups.length === 0 ? (
        <Typography render={<output />} variant="footnote" tone="muted">
          {t("features.studio.caption.noStylesFound")}
        </Typography>
      ) : null}
      {(fontsReady ? groups : []).map(({ key, items }) => {
        const title = t(`features.studio.caption.${GROUP_TITLES[key]}`);
        return (
          <section
            key={key}
            aria-label={title}
            className="flex flex-col gap-group"
          >
            <Typography render={<h3 />} variant="subhead" weight="semibold">
              {title}
            </Typography>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-group">
              {items.map((preset) => (
                <PresetCard
                  key={preset.uuid}
                  preset={preset}
                  sample={sample}
                  durationMs={durationMs}
                  selected={object.preset === preset.uuid}
                  onSelect={() =>
                    onChange({
                      preset: preset.uuid,
                      template: withPreset(object.template, preset.config),
                    })
                  }
                  onDelete={
                    key === "mine"
                      ? () => void removePreset(preset.uuid)
                      : undefined
                  }
                  deleteLabel={
                    key === "mine"
                      ? t("features.studio.caption.deletePreset", {
                          name: preset.name,
                        })
                      : undefined
                  }
                />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
