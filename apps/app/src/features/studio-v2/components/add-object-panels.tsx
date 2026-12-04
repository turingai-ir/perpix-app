import type { CanvasSize } from "../objects/base";
import type { Timing } from "../model/timeline";
import { ALL_DEFINITIONS, type DesignObject } from "../objects/registry";

interface AddObjectPanelsProps {
  designId: string;
  /** The kind whose panel is open, if any. */
  adding: string | null;
  onAddingChange: (kind: string | null) => void;
  canvas: CanvasSize;
  timing: Timing;
  onCreate: (object: DesignObject) => void;
}

/** One panel per kind of object, for making a new one; at most one is open. */
export function AddObjectPanels({
  designId,
  adding,
  onAddingChange,
  canvas,
  timing,
  onCreate,
}: AddObjectPanelsProps) {
  return ALL_DEFINITIONS.map(({ kind, add: { Panel } }) => (
    <Panel
      key={kind}
      designId={designId}
      open={adding === kind}
      onOpenChange={(open) => onAddingChange(open ? kind : null)}
      canvas={canvas}
      timing={timing}
      onCreate={onCreate}
    />
  ));
}
