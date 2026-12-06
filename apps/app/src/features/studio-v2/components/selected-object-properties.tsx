import type { CanvasSize } from "../objects/base";
import { definitionOf, type DesignObject } from "../objects/registry";
import { AnimationPanel } from "./animation-panel";

interface SelectedObjectPropertiesProps {
  designId: string;
  canvas: CanvasSize;
  onAdd: (object: DesignObject) => void;
  object: DesignObject;
  onChange: (object: DesignObject) => void;
  /** Plays the object's clip so its animation can be seen. */
  onPreview: () => void;
}

/** What the selected object's kind lets the user change, and its animation. */
export function SelectedObjectProperties({
  designId,
  canvas,
  onAdd,
  object,
  onChange,
  onPreview,
}: SelectedObjectPropertiesProps) {
  const { Properties } = definitionOf(object);
  // The animation comes first, named, so it is in reach on a narrow screen before the kind's own controls.
  return (
    <>
      <AnimationPanel
        object={object}
        onChange={onChange}
        onPreview={onPreview}
      />
      {Properties ? (
        <Properties
          designId={designId}
          canvas={canvas}
          onAdd={onAdd}
          object={object}
          onChange={(patch) => onChange({ ...object, ...patch })}
        />
      ) : null}
    </>
  );
}
