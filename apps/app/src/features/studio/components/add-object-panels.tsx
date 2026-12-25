import type { Background } from "../model/background";
import type { CanvasSize } from "../objects/base";
import type { Timing } from "../model/timeline";
import { ALL_DEFINITIONS, type DesignObject } from "../objects/registry";
import { BackgroundPanel } from "./background-panel";

interface AddObjectPanelsProps {
  designId: string;
  /** The kind whose panel is open, if any. */
  adding: string | null;
  onAddingChange: (kind: string | null) => void;
  canvas: CanvasSize;
  timing: Timing;
  total?: number;
  onCreate: (object: DesignObject) => void;
  /** The design's background, whose panel opens as the kind "background". */
  background: Background;
  onBackgroundChange: (background: Background, key?: string) => void;
}

/** One panel per kind of object, for making a new one, and the background's; at most one is open. */
export function AddObjectPanels({
  designId,
  adding,
  onAddingChange,
  canvas,
  timing,
  total,
  onCreate,
  background,
  onBackgroundChange,
}: AddObjectPanelsProps) {
  const panels = ALL_DEFINITIONS.flatMap(({ kind, add }) =>
    add ? [{ kind, Panel: add.Panel }] : [],
  ).map(({ kind, Panel }) => (
    <Panel
      key={kind}
      designId={designId}
      open={adding === kind}
      onOpenChange={(open) => onAddingChange(open ? kind : null)}
      canvas={canvas}
      timing={timing}
      total={total}
      onCreate={onCreate}
    />
  ));
  return (
    <>
      {panels}
      <BackgroundPanel
        open={adding === "background"}
        onOpenChange={(open) => onAddingChange(open ? "background" : null)}
        background={background}
        onChange={onBackgroundChange}
      />
    </>
  );
}
