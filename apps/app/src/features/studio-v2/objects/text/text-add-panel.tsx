import { useAppTranslate } from "@/shared/hooks";
import type { AddPanelProps } from "../base";
import { TextEditPanel } from "./text-edit-panel";
import { createTextObject, type TextObject } from "./text-model";

/** Asks for the words, then puts them on the canvas. */
export function TextAddPanel({
  open,
  onOpenChange,
  canvas,
  timing,
  onCreate,
}: AddPanelProps<TextObject>) {
  const { t } = useAppTranslate();

  return (
    <TextEditPanel
      // Each opening starts from an empty box.
      key={String(open)}
      open={open}
      onOpenChange={onOpenChange}
      title={t("features.studioV2.editor.addText")}
      initial=""
      confirmLabel={t("features.studioV2.editor.addText")}
      onConfirm={(text) => onCreate(createTextObject(text, canvas, timing))}
    />
  );
}
