import { ToolbarButton, ToolbarGroup } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import { PALETTE, PALETTE_NAMES } from "../model/palette";

interface ColorSwatchesProps {
  value: string;
  onChange: (color: string) => void;
}

/** The palette as a row of toolbar buttons, for any object that has a colour. */
export function ColorSwatches({ value, onChange }: ColorSwatchesProps) {
  const { t } = useAppTranslate();

  return (
    <ToolbarGroup aria-label={t("features.studioV2.editor.color")}>
      {PALETTE_NAMES.map((name) => (
        <ToolbarButton
          key={name}
          active={value === PALETTE[name]}
          aria-label={t(`features.studioV2.colors.${name}`)}
          onClick={() => onChange(PALETTE[name])}
        >
          <span
            className="size-5 rounded-full border border-foreground/20"
            style={{ backgroundColor: PALETTE[name] }}
            aria-hidden
          />
        </ToolbarButton>
      ))}
    </ToolbarGroup>
  );
}
