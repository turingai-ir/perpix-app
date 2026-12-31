import { useState } from "react";

import { Button } from "@perpix/ui/components/button";
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
} from "@perpix/ui/components/toolbar";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { PALETTE, PALETTE_NAMES } from "../model/palette";
import { cn } from "@perpix/ui/lib/utils";
import { DOCK_ACTION_CLASS } from "./dock-action";
import { ResponsivePanel } from "./responsive-panel";
import { ColorInput } from "./color-input";

interface ColorSwatchesProps {
  value: string;
  /** With a `key`, a run of changes from the colour picker is undone as one step. */
  onChange: (color: string, key?: string) => void;
}

// A ring around the dot keeps a dark colour visible on a dark dock.
const Dot = ({ color }: { color: string }) => (
  <span
    className="size-5 rounded-full border border-foreground/20 ring-2 ring-foreground/30 ring-offset-1 ring-offset-background"
    style={{ backgroundColor: color }}
    aria-hidden
  />
);

interface ColorSwatchesPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string;
  /** With a `key`, a run of changes from the colour picker is undone as one step. */
  onChange: (color: string, key?: string) => void;
}

export function ColorSwatchesPanel({
  open,
  onOpenChange,
  value,
  onChange,
}: ColorSwatchesPanelProps) {
  const { t } = useAppTranslate();
  const label = t("features.studio.editor.color");
  const swatches = PALETTE_NAMES.map((name) => (
    <ToolbarButton
      key={name}
      active={value === PALETTE[name]}
      aria-label={t(`features.studio.colors.${name}`)}
      onClick={() => onChange(PALETTE[name])}
    >
      <Dot color={PALETTE[name]} />
    </ToolbarButton>
  ));

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={onOpenChange}
      keepsCanvas
      title={label}
      closeLabel={t("features.studio.close")}
      footer={
        <Button variant="subtle" onClick={() => onOpenChange(false)}>
          {t("features.studio.close")}
        </Button>
      }
    >
      <div className="flex flex-col gap-block">
        {/* The swatches are toolbar buttons, which need a toolbar around them: the dock's is not one for this panel. */}
        <Toolbar variant="plain" aria-label={label} className="w-full">
          <ToolbarGroup
            aria-label={label}
            className="grid w-full grid-cols-8 justify-items-center"
          >
            {swatches}
          </ToolbarGroup>
        </Toolbar>
        <label className="flex min-h-touch items-center justify-between gap-3">
          <Typography variant="subhead">
            {t("features.studio.background.custom")}
          </Typography>
          <ColorInput
            value={value}
            onChange={(event) => onChange(event.target.value, "color")}
          />
        </label>
      </div>
    </ResponsivePanel>
  );
}

/**
 * An object's colour. From a tablet up the palette is a row in the dock; on a phone, where the row would crowd
 * the dock, one button shows the colour and opens the palette, with a picker for any other.
 */
export function ColorSwatches({ value, onChange }: ColorSwatchesProps) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  const label = t("features.studio.editor.color");
  const swatches = PALETTE_NAMES.map((name) => (
    <ToolbarButton
      key={name}
      active={value === PALETTE[name]}
      aria-label={t(`features.studio.colors.${name}`)}
      onClick={() => onChange(PALETTE[name])}
    >
      <Dot color={PALETTE[name]} />
    </ToolbarButton>
  ));

  return (
    <>
      <ToolbarGroup aria-label={label} className="max-sm:hidden">
        {swatches}
      </ToolbarGroup>
      <ToolbarButton
        className={cn(DOCK_ACTION_CLASS, "sm:hidden")}
        aria-label={label}
        onClick={() => setOpen(true)}
      >
        <Dot color={value} />
        <span>{label}</span>
      </ToolbarButton>
      <ColorSwatchesPanel
        open={open}
        onOpenChange={setOpen}
        value={value}
        onChange={onChange}
      />
    </>
  );
}
