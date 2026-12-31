import type { AddPanelProps } from "../base";
import { cardLook } from "../../model/look";
import { createCardObject, type CardObject } from "./card-model";
import { CardPanel } from "./card-panel";

/** A new card, from the playhead for the seconds asked, never past the end of the design. */
export function CardAddPanel({
  open,
  onOpenChange,
  canvas,
  timing,
  total,
  onCreate,
}: AddPanelProps<CardObject>) {
  // Each opening starts from an empty form.
  if (!open) return null;
  return (
    <CardPanel
      total={total}
      onOpenChange={onOpenChange}
      onConfirm={(draft, seconds) => {
        const duration = Math.min(seconds, total ?? seconds);
        const start = Math.min(timing.start, (total ?? Infinity) - duration);
        onCreate(
          createCardObject(draft, { ...cardLook("mine"), ...draft }, canvas, {
            start: Math.max(0, start),
            duration,
          }),
        );
      }}
    />
  );
}
