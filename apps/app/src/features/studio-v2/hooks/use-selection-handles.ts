import { useLayoutEffect, type RefObject } from "react";
import type Konva from "konva";

import type { DesignObject } from "../objects/registry";

interface Input {
  selected: DesignObject | undefined;
  /** The handles are attached again when these change, since either can replace the selected node. */
  objects: readonly DesignObject[];
  scale: number;
  stageRef: RefObject<Konva.Stage | null>;
  transformerRef: RefObject<Konva.Transformer | null>;
  ghostRef: RefObject<Konva.Group | null>;
}

/**
 * The handles follow the selected object, and so does its ghost beyond the paper: while the object is being
 * moved or resized, Konva's own events carry its position to the ghost, with no React render in between.
 */
export function useSelectionHandles({
  selected,
  objects,
  scale,
  stageRef,
  transformerRef,
  ghostRef,
}: Input) {
  useLayoutEffect(() => {
    const transformer = transformerRef.current;
    const stage = stageRef.current;
    if (!transformer || !stage) return;
    const node = selected
      ? stage.findOne((candidate: Konva.Node) => candidate.id() === selected.id)
      : undefined;
    transformer.nodes(node ? [node] : []);
    transformer.getLayer()?.batchDraw();

    const ghost = ghostRef.current;
    if (!node || !ghost) return;
    const follow = () => {
      ghost.position(node.position());
      ghost.rotation(node.rotation());
      ghost.scale(node.scale());
      ghost.getLayer()?.batchDraw();
    };
    follow();
    node.on("dragmove.ghost transform.ghost", follow);
    return () => {
      node.off(".ghost");
    };
  }, [selected, objects, scale, stageRef, transformerRef, ghostRef]);
}
