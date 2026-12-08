import { memo, useRef } from "react";
import { Group, Rect } from "react-konva";
import type Konva from "konva";

import { cursorProps, setStageCursor } from "./stage-cursor";
import { useBitmapCache } from "../hooks/use-bitmap-cache";
import { isLinked } from "../model/caption-link";
import { definitionOf, type DesignObject } from "../objects/registry";

/**
 * What an object's frame asks of the canvas. It keeps one identity for as long as the canvas lives, so a frame
 * is rendered again only when its own object changes, not whenever the editor does.
 */
export interface ObjectController {
  select: (id: string) => void;
  change: (object: DesignObject) => void;
  /** A drag has begun. */
  moveStart: (id: string) => void;
  /** While dragging: given where the object is, answers where it should be (a snap). */
  move: (
    object: DesignObject,
    position: { x: number; y: number },
  ) => { x: number; y: number } | void;
  /** The drag is over, however it ended. */
  moveEnd: () => void;
}

interface ObjectNodeProps {
  object: DesignObject;
  /** The resolution the object is kept at while it moves. */
  cachePixelRatio: number;
  controller: ObjectController;
  /** Whether it is the selected one: a selected object is moved by hand, an unselected one is picked. */
  selected: boolean;
  /** A video is dragged only after its move button is turned on, so a touch on it scrolls or selects instead. */
  movable: boolean;
  /** Whether the object is being edited inline in DOM, so Konva hides its painted copy. */
  editing?: boolean;
  onEdit?: (id: string) => void;
}

/**
 * The frame every object has on the canvas, whatever it is: placed by its centre, selectable, draggable and
 * transformable. What is inside the frame is the object kind's own `Content`.
 */
export const ObjectNode = memo(function ObjectNode({
  object,
  cachePixelRatio,
  controller,
  selected,
  movable,
  editing = false,
  onEdit,
}: ObjectNodeProps) {
  const { Content, transform, live } = definitionOf(object);
  const group = useRef<Konva.Group>(null);
  // A caption that follows a video is part of it: the video under it is what is picked and moved.
  const part = isLinked(object);

  useBitmapCache(group, object, cachePixelRatio, !live);

  return (
    <Group
      ref={group}
      id={object.id}
      x={object.x}
      y={object.y}
      width={object.width}
      height={object.height}
      offsetX={object.width / 2}
      offsetY={object.height / 2}
      rotation={object.rotation}
      opacity={object.opacity}
      visible={!editing}
      draggable={!part && !editing && (object.kind !== "video" || movable)}
      listening={!part && !editing}
      onPointerDown={() => controller.select(object.id)}
      onDblClick={
        object.kind === "text" && onEdit ? () => onEdit(object.id) : undefined
      }
      onDblTap={
        object.kind === "text" && onEdit ? () => onEdit(object.id) : undefined
      }
      onDragStart={(event) => {
        setStageCursor(event.target, "grabbing");
        controller.moveStart(object.id);
      }}
      onDragMove={(event) => {
        const node = event.target;
        const next = controller.move(object, { x: node.x(), y: node.y() });
        if (next) node.position(next);
      }}
      onDragEnd={(event) => {
        setStageCursor(event.target, "move");
        controller.moveEnd();
        controller.change({
          ...object,
          x: event.target.x(),
          y: event.target.y(),
        });
      }}
      onTransformEnd={(event) => {
        const node = event.target;
        // The transformer scales the node; the size is what is kept, so the scale goes back to 1.
        const width = Math.max(transform.minSize, node.width() * node.scaleX());
        const height = Math.max(
          transform.minSize,
          node.height() * node.scaleY(),
        );
        node.scale({ x: 1, y: 1 });
        controller.change({
          ...object,
          x: node.x(),
          y: node.y(),
          width,
          height,
          rotation: node.rotation(),
        });
      }}
    >
      {/* A kind's own strokes can be too thin to tap; the frame is the target. */}
      <Rect
        width={object.width}
        height={object.height}
        fill="transparent"
        {...cursorProps(selected ? "move" : "pointer")}
      />
      {/* Only the frame is a target; a kind's drawing is not tested for hits, which costs on every redraw. */}
      <Group listening={false}>
        <Content object={object} />
      </Group>
    </Group>
  );
});
