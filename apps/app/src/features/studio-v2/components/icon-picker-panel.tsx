import { useMemo, useState } from "react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { ICON_CATALOG, ICON_NAMES, type IconName } from "../model/icon-catalog";
import { ResponsivePanel } from "./responsive-panel";

interface IconPickerPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (icon: IconName) => void;
}

/** The icons that can be put on the canvas, with a search over their names. */
export function IconPickerPanel({
  open,
  onOpenChange,
  onPick,
}: IconPickerPanelProps) {
  const { t } = useAppTranslate();
  const [query, setQuery] = useState("");

  const labelled = useMemo(
    () =>
      ICON_NAMES.map((name) => ({
        name,
        label: t(`features.studioV2.icons.${name}`),
      })),
    [t],
  );
  const shown = labelled.filter(({ label, name }) => {
    const needle = query.trim().toLowerCase();
    return (
      !needle || label.includes(needle) || name.toLowerCase().includes(needle)
    );
  });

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
          <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {shown.map(({ name, label }) => {
              const Icon = ICON_CATALOG[name];
              return (
                <li key={name}>
                  <Button
                    variant="subtle"
                    aria-label={label}
                    title={label}
                    className="aspect-square h-auto w-full"
                    onClick={() => {
                      onPick(name);
                      onOpenChange(false);
                    }}
                  >
                    <Icon className="size-6" weight="regular" aria-hidden />
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : (
          <Typography variant="footnote" tone="muted" align="center">
            {t("features.studioV2.editor.noIcons")}
          </Typography>
        )}
      </div>
    </ResponsivePanel>
  );
}
