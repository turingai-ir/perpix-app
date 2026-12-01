import { createElement, memo, useMemo, useRef, useState } from "react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { useVirtualizer } from "@tanstack/react-virtual";

import { Button } from "@perpix/ui/components/button";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";
import { ResponsivePanel } from "../../components/responsive-panel";
import type { AddPanelProps } from "../base";
import { iconWords, loadedIconCatalog, type IconCatalog } from "./icon-catalog";
import { createIconObject, type IconObject } from "./icon-model";

/**
 * The most icons shown at once. Rendering a thousand and a half of them, even a few at a time as the list is
 * scrolled, is what makes a phone stutter; a search narrows them down, so the rest are one word away.
 */
const MAX_SHOWN = 48;

/** A cell's side and the gap between cells, in pixels. */
const CELL = 56;
const GAP = 8;

/**
 * Every icon that can be put on the canvas, with a search over their names. There are well over a thousand, so
 * only the rows in view are rendered.
 */
export function IconAddPanel({
  open,
  onOpenChange,
  canvas,
  onCreate,
}: AddPanelProps<IconObject>) {
  const catalog = loadedIconCatalog();
  const { t } = useAppTranslate();
  const { md } = useViewportBreakpoint();
  const [query, setQuery] = useState("");
  const columns = md ? 6 : 4;

  const words = useMemo(
    () => catalog.names.map((name) => ({ name, words: iconWords(name) })),
    [catalog],
  );
  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? words.filter((icon) => icon.words.includes(needle)) : words;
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
          <IconGrid
            // A new search starts from the top.
            key={query}
            icons={shown}
            catalog={catalog}
            columns={columns}
            onPick={(name) => {
              onCreate(createIconObject(name, canvas));
              onOpenChange(false);
            }}
          />
        ) : (
          <Typography variant="footnote" tone="muted" align="center">
            {t("features.studioV2.editor.noIcons")}
          </Typography>
        )}
      </div>
    </ResponsivePanel>
  );
}

interface IconGridProps {
  icons: ReadonlyArray<{ name: string; words: string }>;
  catalog: IconCatalog;
  columns: number;
  onPick: (name: string) => void;
}

function IconGrid({ icons, catalog, columns, onPick }: IconGridProps) {
  const { t } = useAppTranslate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const rows = Math.ceil(icons.length / columns);
  const virtualizer = useVirtualizer({
    count: rows,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => CELL + GAP,
    overscan: 1,
  });

  return (
    <div className="flex flex-col gap-2">
      <ScrollArea
        className="h-[44dvh]"
        viewportRef={scrollRef}
        data-testid="icon-grid"
      >
        <div
          className="relative w-full"
          style={{ height: virtualizer.getTotalSize() }}
        >
          {virtualizer.getVirtualItems().map((row) => (
            <ul
              key={row.key}
              className="absolute inset-x-0 top-0 grid gap-2 pe-3"
              style={{
                height: CELL,
                transform: `translateY(${row.start}px)`,
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              }}
            >
              {icons
                .slice(row.index * columns, (row.index + 1) * columns)
                .map(({ name, words }) => (
                  <li key={name}>
                    <IconCell
                      name={name}
                      words={words}
                      catalog={catalog}
                      onPick={onPick}
                    />
                  </li>
                ))}
            </ul>
          ))}
        </div>
      </ScrollArea>
      {icons.length === MAX_SHOWN ? (
        <Typography variant="caption" tone="muted" align="center">
          {t("features.studioV2.editor.searchForMore")}
        </Typography>
      ) : null}
    </div>
  );
}

interface IconCellProps {
  name: string;
  words: string;
  catalog: IconCatalog;
  onPick: (name: string) => void;
}

/**
 * One icon. It is a plain button, not the kit's glass one: a blurred backdrop on every cell of a long list is
 * what the GPU cannot keep up with while scrolling.
 */
const IconCell = memo(function IconCell({
  name,
  words,
  catalog,
  onPick,
}: IconCellProps) {
  const Icon = catalog.get(name);
  return (
    <button
      type="button"
      aria-label={words}
      title={words}
      onClick={() => onPick(name)}
      className="flex size-full items-center justify-center rounded-control bg-foreground/6 text-foreground focus-ring hover:bg-foreground/12 active:bg-foreground/16"
    >
      {Icon
        ? createElement(Icon, {
            className: "size-6",
            weight: "regular",
            "aria-hidden": true,
          })
        : null}
    </button>
  );
});
