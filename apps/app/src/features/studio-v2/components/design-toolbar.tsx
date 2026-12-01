import type { ComponentType, ReactNode } from "react";
import { TrashIcon, type IconProps } from "@phosphor-icons/react";

import { Toolbar, ToolbarButton } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";

export interface AddTool {
  kind: string;
  /** The message key of its label. */
  labelKey: string;
  Icon: ComponentType<IconProps>;
  onSelect: () => void;
}

interface DesignToolbarProps {
  /** One button per kind of object that can be added. */
  addTools: readonly AddTool[];
  /** Whether an object is selected, which is when it can be removed. */
  hasSelection: boolean;
  /** The selected object's own controls, if its kind has any. */
  properties?: ReactNode;
  onDelete: () => void;
}

/**
 * What can be done to the design: add an object of any kind, and, while one is selected, use its own controls
 * or remove it. The toolbar knows no kind of object; it lays out what it is given.
 */
export function DesignToolbar({
  addTools,
  hasSelection,
  properties,
  onDelete,
}: DesignToolbarProps) {
  const { t } = useAppTranslate();

  return (
    <div className="flex max-w-full flex-col items-center gap-2">
      {properties ? (
        <Toolbar aria-label={t("features.studioV2.editor.selection")}>
          {properties}
        </Toolbar>
      ) : null}
      <Toolbar aria-label={t("features.studioV2.editor.tools")}>
        {addTools.map(({ kind, labelKey, Icon, onSelect }) => (
          <ToolbarButton
            key={kind}
            size="default"
            variant="tinted"
            onClick={onSelect}
            className="gap-1.5"
          >
            <Icon aria-hidden />
            <span>{t(labelKey)}</span>
          </ToolbarButton>
        ))}
        {hasSelection ? (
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
