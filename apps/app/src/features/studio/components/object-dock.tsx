import {
  CheckIcon,
  CirclePlusIcon,
  NotebookPenIcon,
  PaletteIcon,
  PencilIcon,
  TrashIcon,
} from "@animateicons/react/lucide";

import { Toolbar } from "@perpix/ui/components/toolbar";
import { useAppTranslate } from "@/shared/hooks";
import type { DesignObject } from "../objects/registry";
import { DockAction } from "./dock-action";

export interface ObjectDockActions {
  onEditText?: ((id: string) => void) | undefined;
  onStyleText: (id: string) => void;
  onColorIcon: (id: string) => void;
  onDelete: (object: DesignObject) => void;
  onDone: () => void;
  onOpenAdd: () => void;
  onOpenEdit: () => void;
}

/**
 * The dock of a selected text, icon, card or logo, on a phone: what can be done to it, by name and where the thumb is, rather
 * than in small icons over the picture.
 */
export function ObjectDock({
  object,
  variant,
  onEditText,
  onStyleText,
  onColorIcon,
  onDelete,
  onDone,
  onOpenAdd,
  onOpenEdit,
}: ObjectDockActions & {
  object: DesignObject;
  variant: "glass" | "plain";
}) {
  const { t } = useAppTranslate();
  const text = object.kind === "text";

  return (
    <Toolbar variant={variant} aria-label={t("features.studio.editor.tools")}>
      {text ? (
        <DockAction
          icon={<NotebookPenIcon aria-hidden />}
          label={t("features.studio.dock.words")}
          aria-label={t("features.studio.dock.editText")}
          onClick={() => onEditText?.(object.id)}
        />
      ) : null}
      {object.kind === "card" ? (
        <DockAction
          variant="accent"
          icon={<NotebookPenIcon aria-hidden />}
          label={t("features.studio.card.edit")}
          onClick={() => onStyleText(object.id)}
        />
      ) : null}
      {text || object.kind === "icon" ? (
        <DockAction
          variant="accent"
          icon={<PaletteIcon aria-hidden />}
          label={t(
            text
              ? "features.studio.dock.appearance"
              : "features.studio.editor.color",
          )}
          aria-label={t(
            text
              ? "features.studio.textAppearance.title"
              : "features.studio.editor.color",
          )}
          onClick={() =>
            text ? onStyleText(object.id) : onColorIcon(object.id)
          }
        />
      ) : null}
      <DockAction
        icon={<TrashIcon aria-hidden />}
        label={t("features.studio.dock.delete")}
        onClick={() => onDelete(object)}
      />
      <DockAction
        icon={<PencilIcon aria-hidden />}
        label={t("features.studio.dock.edit")}
        onClick={onOpenEdit}
      />
      <DockAction
        icon={<CirclePlusIcon aria-hidden />}
        label={t("features.studio.dock.add")}
        onClick={onOpenAdd}
      />
      <DockAction
        icon={<CheckIcon aria-hidden />}
        label={t("features.studio.caption.done")}
        onClick={onDone}
      />
    </Toolbar>
  );
}
