import { PlusIcon, TrashIcon } from "@phosphor-icons/react";

import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
} from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import { ICON_COLOR_NAMES, ICON_COLORS } from "../model/document";

interface DesignToolbarProps {
  onAddIcon: () => void;
  /** The colour of the selected icon, or null when nothing is selected. */
  color: string | null;
  onColorChange: (color: string) => void;
  onDelete: () => void;
}

/** What can be done to the design: add an icon, and recolour or remove the selected one. */
export function DesignToolbar({
  onAddIcon,
  color,
  onColorChange,
  onDelete,
}: DesignToolbarProps) {
  const { t } = useAppTranslate();
  const selected = color !== null;

  return (
    <div className="flex max-w-full flex-col items-center gap-2">
      {selected ? (
        <Toolbar aria-label={t("features.studioV2.editor.selection")}>
          <ToolbarGroup aria-label={t("features.studioV2.editor.color")}>
            {ICON_COLOR_NAMES.map((name) => (
              <ToolbarButton
                key={name}
                active={color === ICON_COLORS[name]}
                aria-label={t(`features.studioV2.colors.${name}`)}
                onClick={() => onColorChange(ICON_COLORS[name])}
              >
                <span
                  className="size-5 rounded-full border border-foreground/20"
                  style={{ backgroundColor: ICON_COLORS[name] }}
                  aria-hidden
                />
              </ToolbarButton>
            ))}
          </ToolbarGroup>
        </Toolbar>
      ) : null}
      <Toolbar aria-label={t("features.studioV2.editor.tools")}>
        <ToolbarButton
          size="default"
          variant="tinted"
          onClick={onAddIcon}
          className="gap-1.5"
        >
          <PlusIcon aria-hidden />
          <span>{t("features.studioV2.editor.addIcon")}</span>
        </ToolbarButton>
        {selected ? (
          <ToolbarButton
            variant="destructive"
            onClick={onDelete}
            aria-label={t("features.studioV2.editor.delete")}
          >
            <TrashIcon aria-hidden />
          </ToolbarButton>
        ) : null}
      </Toolbar>
    </div>
  );
}
