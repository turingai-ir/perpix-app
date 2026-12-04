import type { Timing } from "../model/timeline";
import type { DesignObject } from "../objects/registry";
import { SelectedObjectProperties } from "./selected-object-properties";
import { TimingNudge } from "./timing-nudge";

interface SelectionDockOptions {
  designId: string;
  selected: DesignObject | undefined;
  total: number;
  /** With the timeline open, the dock also nudges the clip's timing. */
  timelineOpen: boolean;
  onChange: (object: DesignObject) => void;
  onNudge: (timing: Timing) => void;
  onDelete: () => void;
  onPreview: () => void;
}

/** What the dock shows for the selected object, or nothing when none is. */
export function selectionDock({
  designId,
  selected,
  total,
  timelineOpen,
  onChange,
  onNudge,
  onDelete,
  onPreview,
}: SelectionDockOptions) {
  if (!selected) return null;
  return {
    onDelete,
    extra: timelineOpen ? (
      <TimingNudge
        timing={{ start: selected.start, duration: selected.duration }}
        total={total}
        onChange={onNudge}
      />
    ) : undefined,
    properties: (
      <SelectedObjectProperties
        designId={designId}
        object={selected}
        onChange={onChange}
        onPreview={onPreview}
      />
    ),
  };
}
