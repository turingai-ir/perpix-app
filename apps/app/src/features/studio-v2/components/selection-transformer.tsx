import type { Ref } from "react";
import { Transformer } from "react-konva";
import type Konva from "konva";

import { COARSE_POINTER } from "../model/pointer";
import type { Box } from "../model/snapping";
import type { TransformRules } from "../objects/base";

const CORNER_ANCHORS = ["top-left", "top-right", "bottom-left", "bottom-right"];
const ALL_ANCHORS = [
  ...CORNER_ANCHORS,
  "top-center",
  "middle-left",
  "middle-right",
  "bottom-center",
];
/** A turn locks to these angles, a few degrees either side. */
const ROTATION_SNAPS = [0, 45, 90, 135, 180, 225, 270, 315];
const ROTATION_SNAP_TOLERANCE = 5;
const SELECTION_COLOR = "#3b82f6";

interface SelectionTransformerProps {
  ref: Ref<Konva.Transformer>;
  /** What the selected object allows, from its kind. */
  rules: TransformRules | undefined;
  boundBoxFunc: (previous: Box, next: Box) => Box;
  onTransformStart: () => void;
  onTransformEnd: () => void;
}

/** The handles around the selected object. */
const FRAME_GAP = 6;
const PILL = { long: COARSE_POINTER ? 24 : 18, short: COARSE_POINTER ? 8 : 6 };

/** The handles in the middle of the sides are slim pills along their side, as in other editors, not circles. */
const slimSideAnchors = (anchor: Konva.Rect) => {
  const name = anchor.name();
  const side =
    name.includes("middle-left") || name.includes("middle-right");
  const edge = name.includes("top-center") || name.includes("bottom-center");
  if (!side && !edge) return;
  const width = side ? PILL.short : PILL.long;
  const height = side ? PILL.long : PILL.short;
  // Konva's own offset carries the frame's padding: it is kept, and moved by only half the change in size.
  anchor.offsetX(anchor.offsetX() + (width - anchor.width()) / 2);
  anchor.offsetY(anchor.offsetY() + (height - anchor.height()) / 2);
  anchor.width(width);
  anchor.height(height);
  anchor.cornerRadius(PILL.short / 2);
  // Slim to the eye, but as easy to catch as before.
  anchor.hitStrokeWidth(COARSE_POINTER ? 16 : 8);
};

export function SelectionTransformer({
  ref,
  rules,
  boundBoxFunc,
  onTransformStart,
  onTransformEnd,
}: SelectionTransformerProps) {
  return (
    <Transformer
      ref={ref}
      keepRatio={rules?.keepRatio ?? true}
      rotateEnabled={rules?.rotate ?? true}
      flipEnabled={false}
      enabledAnchors={rules?.keepRatio === false ? ALL_ANCHORS : CORNER_ANCHORS}
      anchorSize={COARSE_POINTER ? 22 : 14}
      anchorCornerRadius={COARSE_POINTER ? 11 : 7}
      // The frame stands a little off the object, so its handles do not sit on a text's first or last letter.
      padding={FRAME_GAP}
      anchorStyleFunc={slimSideAnchors}
      borderStroke={SELECTION_COLOR}
      anchorStroke={SELECTION_COLOR}
      anchorStrokeWidth={2}
      borderStrokeWidth={1.5}
      rotationSnaps={ROTATION_SNAPS}
      rotationSnapTolerance={ROTATION_SNAP_TOLERANCE}
      boundBoxFunc={boundBoxFunc}
      onTransformStart={onTransformStart}
      onTransformEnd={onTransformEnd}
    />
  );
}
