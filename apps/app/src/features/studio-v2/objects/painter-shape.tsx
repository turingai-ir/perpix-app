import { Shape } from "react-konva";

import { layerTime } from "../model/design-clock";
import type { Painter } from "./base";

interface PainterShapeProps<T extends { width: number; height: number }> {
  object: T;
  painter: { paint: (painter: Painter, object: T, time: number) => void };
}

/** An object on the Konva canvas, drawn by the same painter as an export, so the editor and the video match. */
export function PainterShape<T extends { width: number; height: number }>({
  object,
  painter,
}: PainterShapeProps<T>) {
  return (
    <Shape
      width={object.width}
      height={object.height}
      sceneFunc={(context, shape) => {
        const target = context._context;
        target.save();
        painter.paint(target, object, layerTime(shape));
        target.restore();
      }}
    />
  );
}
