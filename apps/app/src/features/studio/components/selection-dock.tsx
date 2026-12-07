import type { ReactNode } from "react";

import type { Timing } from "../model/timeline";
import type { CanvasSize } from "../objects/base";
import type { DesignObject } from "../objects/registry";
import { SelectedObjectProperties } from "./selected-object-properties";
import { TimingNudge } from "./timing-nudge";

interface SelectionDockOptions {
  designId: string;
  canvas: CanvasSize;
  objects: readonly DesignObject[];
  onAdd: (object: DesignObject) => void;
  onSwap: (oldId: string, object: DesignObject) => void;
  selected: DesignObject | undefined;
  moving: boolean;
  onToggleMove: () => void;
  total: number;
  /** With the timeline open, the tools to cut and copy the clip, before its own tools. */
  clipTools?: ReactNode;
  /** With the timeline open, the dock also nudges the clip's timing. */
  timelineOpen: boolean;
  onChange: (object: DesignObject) => void;
  onNudge: (timing: Timing) => void;
  onDelete: () => void;
  onDeselect: () => void;
  onPreview: () => void;
}

/** What the dock shows for the selected object, or nothing when none is. */
export function selectionDock({
  designId,
  canvas,
  objects,
  clipTools,
  onAdd,
  onSwap,
  selected,
  moving,
  onToggleMove,
  total,
  timelineOpen,
  onChange,
  onNudge,
  onDelete,
  onDeselect,
  onPreview,
}: SelectionDockOptions) {
  if (!selected) return null;
  return {
    onDelete,
    onDeselect,
    clipTools,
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
        canvas={canvas}
        objects={objects}
        onAdd={onAdd}
        onSwap={onSwap}
        moving={moving}
        onToggleMove={onToggleMove}
        object={selected}
        onChange={onChange}
        onPreview={onPreview}
      />
    ),
  };
}
