import { useEffect, useRef } from "react";
import { Group, Rect } from "react-konva";
import type Konva from "konva";

import { definitionOf, type DesignObject } from "../objects/registry";

interface ObjectNodeProps {
  object: DesignObject;
  onSelect: (id: string) => void;
  onChange: (object: DesignObject) => void;
  /** The resolution the object is kept at while it moves. */
  cachePixelRatio: number;
  /** A drag has begun. */
  onMoveStart?: (id: string) => void;
  /** While dragging: given where the object is, answers where it should be (a snap), or nothing to leave it. */
  onMove?: (
    object: DesignObject,
    position: { x: number; y: number },
  ) => { x: number; y: number } | void;
  /** The drag is over, however it ended. */
  onMoveEnd?: () => void;
}

/**
 * The frame every object has on the canvas, whatever it is: placed by its centre, selectable, draggable and
 * transformable. What is inside the frame is the object kind's own `Content`.
 */
export function ObjectNode({
  object,
  onSelect,
  onChange,
  cachePixelRatio,
  onMoveStart,
  onMove,
  onMoveEnd,
}: ObjectNodeProps) {
  const { Content, transform } = definitionOf(object);
  const group = useRef<Konva.Group>(null);

  // Drawing a vector shape again on every frame of a drag is the slow part; a bitmap of it is one blit. Where it
  // is, how it is turned and which way it faces do not change how it looks, anything else does.
  const { x: _x, y: _y, rotation: _rotation, ...look } = object;
  const appearance = JSON.stringify(look);
  useEffect(() => {
    const node = group.current;
    if (!node) return;
    node.clearCache();
    node.cache({ pixelRatio: cachePixelRatio });
    node.getLayer()?.batchDraw();
  }, [appearance, cachePixelRatio]);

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
      draggable
      onPointerDown={() => onSelect(object.id)}
      onDragStart={() => onMoveStart?.(object.id)}
      onDragMove={(event) => {
        const node = event.target;
        const next = onMove?.(object, { x: node.x(), y: node.y() });
        if (next) node.position(next);
      }}
      onDragEnd={(event) => {
        onMoveEnd?.();
        onChange({ ...object, x: event.target.x(), y: event.target.y() });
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
        onChange({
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
      <Rect width={object.width} height={object.height} fill="transparent" />
      {/* Only the frame is a target; a kind's drawing is not tested for hits, which costs on every redraw. */}
      <Group listening={false}>
        <Content object={object} />
      </Group>
    </Group>
  );
}
