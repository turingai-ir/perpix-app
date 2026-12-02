import type Konva from "konva";

/**
 * The mouse cursors of the canvases. A canvas has one element, so what the pointer is over has to be told to
 * it: the cursor is set on the stage's container as the pointer enters a node and leaves it.
 */
export type StageCursor =
  | "default"
  | "pointer"
  | "move"
  | "grab"
  | "grabbing"
  | "ew-resize"
  | "crosshair";

export const setStageCursor = (
  node: Konva.Node | null | undefined,
  cursor: StageCursor,
) => {
  const container = node?.getStage()?.container();
  if (container) container.style.cursor = cursor;
};

/**
 * Props that give a node a cursor while the pointer is over it. `hover` may differ from what a drag shows: a
 * clip is grabbed by hand, an object is moved.
 */
export const cursorProps = (cursor: StageCursor) => ({
  onMouseEnter: (event: Konva.KonvaEventObject<MouseEvent>) =>
    setStageCursor(event.target, cursor),
  onMouseLeave: (event: Konva.KonvaEventObject<MouseEvent>) =>
    setStageCursor(event.target, "default"),
});

/**
 * The cursor for the whole page while a drag that follows the pointer across the window is going on, so it does
 * not flicker back to the arrow when the pointer leaves the canvas. Returns how to put it back.
 */
export const holdPageCursor = (cursor: StageCursor): (() => void) => {
  const previous = document.body.style.cursor;
  document.body.style.cursor = cursor;
  return () => {
    document.body.style.cursor = previous;
  };
};

/** Stops an event from reaching the nodes beneath, such as a clip that a handle on it must not move. */
export const stopBubbling = (event: Konva.KonvaEventObject<Event>) => {
  event.cancelBubble = true;
};
