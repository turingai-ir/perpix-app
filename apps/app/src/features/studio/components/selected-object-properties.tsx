import type { CanvasSize } from "../objects/base";
import { definitionOf, type DesignObject } from "../objects/registry";
import { captionsOfVideo } from "../model/caption-link";
import { CaptionProperties } from "../objects/caption/caption-properties";
import { AnimationPanel } from "./animation-panel";

interface SelectedObjectPropertiesProps {
  designId: string;
  canvas: CanvasSize;
  objects: readonly DesignObject[];
  onAdd: (object: DesignObject) => void;
  onSwap: (oldId: string, object: DesignObject) => void;
  moving: boolean;
  onToggleMove: () => void;
  object: DesignObject;
  onChange: (object: DesignObject) => void;
  /** Plays the object's clip so its animation can be seen. */
  onPreview: () => void;
}

/** What the selected object's kind lets the user change, and its animation. */
export function SelectedObjectProperties({
  designId,
  canvas,
  objects,
  onAdd,
  onSwap,
  moving,
  onToggleMove,
  object,
  onChange,
  onPreview,
}: SelectedObjectPropertiesProps) {
  const { Properties } = definitionOf(object);
  const properties = Properties ? (
    <Properties
      designId={designId}
      canvas={canvas}
      objects={objects}
      onAdd={onAdd}
      onSwap={(next) => onSwap(object.id, next)}
      moving={moving}
      onToggleMove={onToggleMove}
      object={object}
      onChange={(patch) => onChange({ ...object, ...patch })}
    />
  ) : null;
  // A video's caption is what the editor is for: its tools come first, then the animation.
  const captions =
    object.kind === "video"
      ? captionsOfVideo(objects, object.id).map((caption) => (
          <CaptionProperties
            key={caption.id}
            designId={designId}
            canvas={canvas}
            objects={objects}
            onAdd={onAdd}
            onSwap={(next) => onSwap(caption.id, next)}
            object={caption}
            onChange={(patch) => onChange({ ...caption, ...patch })}
          />
        ))
      : null;
  return (
    <>
      {captions}
      {object.kind === "video" ? properties : null}
      <AnimationPanel
        object={object}
        onChange={onChange}
        onPreview={onPreview}
      />
      {object.kind === "video" ? null : properties}
    </>
  );
}
