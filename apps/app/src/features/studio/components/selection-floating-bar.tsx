import {
  PaletteIcon,
  NotebookPenIcon,
  TrashIcon,
} from "@animateicons/react/lucide";
import type { ReactNode } from "react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import type { CaptionObject } from "../objects/caption/caption-model";
import type { IconObject } from "../objects/icon/icon-model";
import type { DesignObject } from "../objects/registry";
import { StudioTooltip } from "./studio-tooltip";

/**
 * The bar sits above the selection with room for the turn handle between them (the handle floats 26 pixels over
 * the frame): a bar closer than that covers the handle and takes the press meant for it.
 */
const ABOVE_OFFSET = 76;
/** Under this much room above the selection the bar goes below it. */
const ABOVE_ROOM = 84;

function FloatingAction({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <StudioTooltip content={label}>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        shape="pill"
        aria-label={label}
        onClick={onClick}
      >
        {children}
      </Button>
    </StudioTooltip>
  );
}

interface SelectionFloatingBarProps {
  selected: DesignObject;
  box: { x: number; y: number; width: number; height: number };
  scale: number;
  paper: { width: number; height: number };
  onEditText?: ((id: string) => void) | undefined;
  /** Opens the look of a text, or the words and look of a card. */
  onStyleText?: ((object: { id: string }) => void) | undefined;
  onColorIcon?: ((icon: IconObject) => void) | undefined;
  onEditCaptionPage?: ((caption: CaptionObject) => void) | undefined;
  onStyleCaption?: ((caption: CaptionObject) => void) | undefined;
  onDeleteObject?: ((object: DesignObject) => void) | undefined;
}

/**
 * Compact Canva-style floating action bar anchored above (or below) the selected object.
 */
export function SelectionFloatingBar({
  selected,
  box,
  scale,
  paper,
  onEditText,
  onStyleText,
  onColorIcon,
  onEditCaptionPage,
  onStyleCaption,
  onDeleteObject,
}: SelectionFloatingBarProps) {
  const { t } = useAppTranslate();
  return (
    <div
      className="pointer-events-auto absolute z-20 flex -translate-x-1/2 items-center gap-1 rounded-full glass-flat px-2 py-1"
      style={{
        left: Math.min(
          Math.max(box.x * scale, 72),
          Math.max(72, paper.width - 72),
        ),
        top:
          (box.y - box.height / 2) * scale > ABOVE_ROOM
            ? (box.y - box.height / 2) * scale - ABOVE_OFFSET
            : Math.min(
                paper.height - 40,
                (box.y + box.height / 2) * scale + 10,
              ),
      }}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {selected.kind === "caption" ? (
        <>
          {onEditCaptionPage ? (
            <FloatingAction
              label={t("features.studio.caption.editWord")}
              onClick={() => onEditCaptionPage(selected)}
            >
              <NotebookPenIcon aria-hidden />
            </FloatingAction>
          ) : null}
          {onStyleCaption ? (
            <FloatingAction
              label={t("features.studio.caption.style")}
              onClick={() => onStyleCaption(selected)}
            >
              <PaletteIcon aria-hidden />
            </FloatingAction>
          ) : null}
        </>
      ) : null}
      {selected.kind === "text" ? (
        <>
          {onEditText ? (
            <FloatingAction
              label={t("features.studio.dock.editText")}
              onClick={() => onEditText(selected.id)}
            >
              <NotebookPenIcon aria-hidden />
            </FloatingAction>
          ) : null}
          {onStyleText ? (
            <FloatingAction
              label={t("features.studio.textAppearance.title")}
              onClick={() => onStyleText(selected)}
            >
              <PaletteIcon aria-hidden />
            </FloatingAction>
          ) : null}
        </>
      ) : null}
      {selected.kind === "card" && onStyleText ? (
        <FloatingAction
          label={t("features.studio.card.editTitle")}
          onClick={() => onStyleText(selected)}
        >
          <NotebookPenIcon aria-hidden />
        </FloatingAction>
      ) : null}
      {selected.kind === "icon" && onColorIcon ? (
        <FloatingAction
          label={t("features.studio.editor.color")}
          onClick={() => onColorIcon(selected)}
        >
          <PaletteIcon aria-hidden />
        </FloatingAction>
      ) : null}
      {onDeleteObject ? (
        <FloatingAction
          label={t("features.studio.dock.delete")}
          onClick={() => onDeleteObject(selected)}
        >
          <TrashIcon aria-hidden />
        </FloatingAction>
      ) : null}
    </div>
  );
}
