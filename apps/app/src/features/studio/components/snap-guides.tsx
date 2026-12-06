import { useImperativeHandle, useRef, type Ref } from "react";
import { Line } from "react-konva";
import type Konva from "konva";

import type { Guide } from "../model/snapping";

/** One array for every idle line: a new one each render would make React reset lines that are drawn. */
const NO_POINTS = [0, 0, 0, 0];
const GUIDE_COLOR = "#f43f5e";
/** More lines than this at once is more than anyone can read; the rest are left out. */
const MAX_GUIDES = 8;

export interface SnapGuidesHandle {
  /** Shows exactly these lines, and hides the rest. */
  show: (guides: readonly Guide[]) => void;
}

interface SnapGuidesProps {
  width: number;
  height: number;
  /** How far the stage is scaled down, so the lines can stay a hair's width on screen. */
  scale: number;
  handle: Ref<SnapGuidesHandle>;
}

/**
 * The lines a dragged object has locked to. They change on every frame of a drag, so they are drawn on the
 * Konva nodes directly and only their layer is redrawn: going through React state would render the whole editor
 * sixty times a second.
 */
export function SnapGuides({ width, height, scale, handle }: SnapGuidesProps) {
  const lines = useRef<Array<Konva.Line | null>>([]);

  useImperativeHandle(
    handle,
    () => ({
      show: (guides) => {
        let layer: Konva.Layer | null | undefined;
        lines.current.forEach((line, index) => {
          if (!line) return;
          layer ??= line.getLayer();
          const guide = guides[index];
          if (!guide) {
            line.visible(false);
            return;
          }
          line.points(
            guide.axis === "x"
              ? [guide.position, 0, guide.position, height]
              : [0, guide.position, width, guide.position],
          );
          line.visible(true);
        });
        layer?.batchDraw();
      },
    }),
    [width, height],
  );

  return Array.from({ length: MAX_GUIDES }, (_, index) => (
    <Line
      key={index}
      ref={(line) => {
        lines.current[index] = line;
      }}
      points={NO_POINTS}
      stroke={GUIDE_COLOR}
      strokeWidth={1.5 / scale}
      visible={false}
      listening={false}
      perfectDrawEnabled={false}
    />
  ));
}
