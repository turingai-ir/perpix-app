import { useMemo, useState } from "react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { ResponsivePanel } from "../../components/responsive-panel";
import type { AddPanelProps } from "../base";
import { iconWords, loadedIconCatalog } from "./icon-catalog";
import { IconCanvasGrid } from "./icon-canvas-grid";
import { createIconObject, type IconObject } from "./icon-model";

/**
 * The most icons shown at once; a search narrows them down, so the rest are one word away. They are painted on
 * one canvas, so this is a choice of how much to put in front of a person, not of what the page can bear.
 */
const MAX_SHOWN = 48;

/**
 * How well an icon's words match what was typed, the lower the better, or null for no match: the exact name,
 * then names that start with it, then names with a word that starts with it, then names that contain it.
 * Among equals the alphabetical order of the catalog stands.
 */
const rankMatch = (words: string, needle: string): number | null => {
  if (words === needle) return 0;
  if (words.startsWith(needle)) return 1;
  if (words.split(" ").some((word) => word.startsWith(needle))) return 2;
  return words.includes(needle) ? 3 : null;
};

/** Every icon that can be put on the canvas, with a search over their names. */
export function IconAddPanel({
  open,
  onOpenChange,
  canvas,
  onCreate,
}: AddPanelProps<IconObject>) {
  const catalog = loadedIconCatalog();
  const { t } = useAppTranslate();
  const [query, setQuery] = useState("");

  const words = useMemo(
    () => catalog.names.map((name) => ({ name, words: iconWords(name) })),
    [catalog],
  );
  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return words.slice(0, MAX_SHOWN);
    return words
      .map((icon) => ({ icon, rank: rankMatch(icon.words, needle) }))
      .filter(({ rank }) => rank !== null)
      .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0))
      .slice(0, MAX_SHOWN)
      .map(({ icon }) => icon);
  }, [words, query]);

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={(next) => {
        if (!next) setQuery("");
        onOpenChange(next);
      }}
      title={t("features.studioV2.editor.addIcon")}
      closeLabel={t("features.studioV2.close")}
      size="lg"
      footer={
        <Button variant="subtle" onClick={() => onOpenChange(false)}>
          {t("features.studioV2.close")}
        </Button>
      }
    >
      <div className="flex flex-col gap-block">
        <Input
          size="sm"
          type="search"
          dir="ltr"
          label={t("features.studioV2.editor.searchIcons")}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          startIcon={<MagnifyingGlassIcon aria-hidden />}
          autoComplete="off"
          enterKeyHint="search"
          clearable
          onClear={() => setQuery("")}
          clearLabel={t("features.studioV2.create.clearTitle")}
        />
        {shown.length ? (
          <>
            <IconCanvasGrid
              // A new search starts from the top.
              key={query}
              icons={shown}
              catalog={catalog}
              onPick={(name) => {
                onCreate(createIconObject(name, canvas));
                onOpenChange(false);
              }}
            />
            {shown.length === MAX_SHOWN ? (
              <Typography variant="caption" tone="muted" align="center">
                {t("features.studioV2.editor.searchForMore")}
              </Typography>
            ) : null}
          </>
        ) : (
          <Typography variant="footnote" tone="muted" align="center">
            {t("features.studioV2.editor.noIcons")}
          </Typography>
        )}
      </div>
    </ResponsivePanel>
  );
}
