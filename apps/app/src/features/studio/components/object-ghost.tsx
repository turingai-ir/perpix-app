import { forwardRef, useRef, useImperativeHandle } from "react";
import { Group } from "react-konva";
import type Konva from "konva";

import { useBitmapCache } from "../hooks/use-bitmap-cache";
import { definitionOf, type DesignObject } from "../objects/registry";

interface ObjectGhostProps {
  object: DesignObject;
  cachePixelRatio: number;
}

/**
 * A copy of an object that is drawn as it is, with no clipping, to show the part of a selected object that lies
 * beyond the paper. It takes no part in hit tests; the canvas keeps it where the real object is.
 */
export const ObjectGhost = forwardRef<Konva.Group, ObjectGhostProps>(
  function ObjectGhost({ object, cachePixelRatio }, ref) {
    const { Content } = definitionOf(object);
    const group = useRef<Konva.Group>(null);
    useImperativeHandle(ref, () => group.current as Konva.Group);
    useBitmapCache(group, object, cachePixelRatio);

    return (
      <Group
        ref={group}
        x={object.x}
        y={object.y}
        width={object.width}
        height={object.height}
        offsetX={object.width / 2}
        offsetY={object.height / 2}
        rotation={object.rotation}
        listening={false}
      >
        <Content object={object} />
      </Group>
    );
  },
);
