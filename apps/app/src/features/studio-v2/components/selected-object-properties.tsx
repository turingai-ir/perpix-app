import { definitionOf, type DesignObject } from "../objects/registry";
import { AnimationPanel } from "./animation-panel";

interface SelectedObjectPropertiesProps {
  designId: string;
  object: DesignObject;
  onChange: (object: DesignObject) => void;
  /** Plays the object's clip so its animation can be seen. */
  onPreview: () => void;
}

/** What the selected object's kind lets the user change, and its animation. */
export function SelectedObjectProperties({
  designId,
  object,
  onChange,
  onPreview,
}: SelectedObjectPropertiesProps) {
  const { Properties } = definitionOf(object);
  return (
    <>
      {Properties ? (
        <Properties
          designId={designId}
          object={object}
          onChange={(patch) => onChange({ ...object, ...patch })}
        />
      ) : null}
      <AnimationPanel
        object={object}
        onChange={onChange}
        onPreview={onPreview}
      />
    </>
  );
}
