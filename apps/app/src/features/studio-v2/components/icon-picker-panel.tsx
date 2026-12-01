import { useMemo, useRef, useState } from "react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { useVirtualizer } from "@tanstack/react-virtual";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";
import { iconWords, type IconCatalog } from "../model/icon-catalog";
import { ResponsivePanel } from "./responsive-panel";

interface IconPickerPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  catalog: IconCatalog;
  onPick: (icon: string) => void;
}

/** A cell's side and the gap between cells, in pixels. */
const CELL = 56;
const GAP = 8;

/**
 * Every icon that can be put on the canvas, with a search over their names. There are well over a thousand, so
 * only the rows in view are rendered.
 */
export function IconPickerPanel({
  open,
  onOpenChange,
  catalog,
  onPick,
}: IconPickerPanelProps) {
  const { t } = useAppTranslate();
  const { md } = useViewportBreakpoint();
  const [query, setQuery] = useState("");
  const columns = md ? 8 : 5;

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
              onPick(name);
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
  const scrollRef = useRef<HTMLDivElement>(null);
  const rows = Math.ceil(icons.length / columns);
  const virtualizer = useVirtualizer({
    count: rows,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => CELL + GAP,
    overscan: 4,
  });

  return (
    <div
      ref={scrollRef}
      className="h-[50dvh] overflow-y-auto overscroll-contain"
      data-testid="icon-grid"
    >
      <div
        className="relative w-full"
        style={{ height: virtualizer.getTotalSize() }}
      >
        {virtualizer.getVirtualItems().map((row) => (
          <ul
            key={row.key}
            className="absolute inset-x-0 top-0 grid gap-2"
            style={{
              height: CELL,
              transform: `translateY(${row.start}px)`,
              gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            }}
          >
            {icons
              .slice(row.index * columns, (row.index + 1) * columns)
              .map(({ name, words }) => {
                const Icon = catalog.get(name);
                return (
                  <li key={name}>
                    <Button
                      variant="subtle"
                      aria-label={words}
                      title={words}
                      className="size-full"
                      onClick={() => onPick(name)}
                    >
                      {Icon ? (
                        <Icon className="size-6" weight="regular" aria-hidden />
                      ) : null}
                    </Button>
                  </li>
                );
              })}
          </ul>
        ))}
      </div>
    </div>
  );
}
