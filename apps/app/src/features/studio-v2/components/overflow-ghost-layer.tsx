import type { Ref } from "react";
import { Group, Layer } from "react-konva";
import type Konva from "konva";

import type { DesignObject } from "../objects/registry";
import { ObjectGhost } from "./object-ghost";

/** How strongly the part of a selected object beyond the paper shows. */
const OVERFLOW_OPACITY = 0.5;
/** Larger than any screen, for the regions outside the paper. */
const FAR = 100_000;

/** Everything but the paper, as four bands around it: the region the ghost of a selected object may fill. */
const clipOutsidePaper =
  (width: number, height: number) => (context: Konva.Context) => {
    context.rect(-FAR, -FAR, width + 2 * FAR, FAR);
    context.rect(-FAR, height, width + 2 * FAR, FAR);
    context.rect(-FAR, 0, FAR, height);
    context.rect(width, 0, FAR, height);
  };

interface OverflowGhostLayerProps {
  ghostRef: Ref<Konva.Group>;
  selected: DesignObject | undefined;
  width: number;
  height: number;
  cachePixelRatio: number;
}

/** The selected object, dimmed and only where the paper is not. */
export function OverflowGhostLayer({
  ghostRef,
  selected,
  width,
  height,
  cachePixelRatio,
}: OverflowGhostLayerProps) {
  return (
    <Layer listening={false} opacity={OVERFLOW_OPACITY}>
      {selected ? (
        <Group clipFunc={clipOutsidePaper(width, height)}>
          <ObjectGhost
            ref={ghostRef}
            object={selected}
            cachePixelRatio={cachePixelRatio}
          />
        </Group>
      ) : null}
    </Layer>
  );
}
