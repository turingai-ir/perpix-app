import {
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from "react";

import {
  SNAP_DISTANCE,
  hitCaptionAt,
  hitObjectAt,
  type HandleId,
  type LiveObjectOverride,
} from "../model/canvas-geometry";
import { boundsOf, type Guide } from "../model/snapping";
import type { CaptionObject } from "../objects/caption/caption-model";
import { captionBlockBox } from "../objects/caption/caption-painter";
import type { DesignObject } from "../objects/registry";
import {
  applyDragMove,
  applyPinchMove,
  applyResizeMove,
  applyRotateMove,
  overrideChanged,
} from "./canvas-gesture-math";
import {
  initialOverride,
  startPinch,
  startResize,
  startRotate,
  type GestureState,
} from "./canvas-gesture-state";
import type { Playhead } from "./use-playhead";

interface UseCanvasGestureOptions {
  rootRef: RefObject<HTMLDivElement | null>;
  width: number;
  height: number;
  scale: number;
  objects: readonly DesignObject[];
  selected: DesignObject | undefined;
  movingId: string | null;
  editingTextId: string | null | undefined;
  timed: boolean;
  clock: Playhead;
  duration: number;
  playing: boolean;
  onSelect: (id: string | null) => void;
  onObjectChange: (object: DesignObject) => void;
  onLiveTransform: (override: LiveObjectOverride | null) => void;
  onEditText?: ((id: string) => void) | undefined;
  /** A second tap on a caption: its words on screen are to be edited there. */
  onEditCaptionPage?: ((caption: CaptionObject) => void) | undefined;
}

/**
 * Manages pointer selection, dragging, resizing, rotation, and snap guides
 * for objects on the studio canvas.
 */
export function useCanvasGesture({
  rootRef,
  width,
  height,
  scale,
  objects,
  selected,
  movingId,
  editingTextId,
  timed,
  clock,
  duration,
  playing,
  onSelect,
  onObjectChange,
  onLiveTransform,
  onEditText,
  onEditCaptionPage,
}: UseCanvasGestureOptions) {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [liveBox, setLiveBox] = useState<LiveObjectOverride | null>(null);
  const [cursor, setCursor] = useState<string>("");
  const gestureRef = useRef<GestureState | null>(null);
  const pointersRef = useRef<Map<number, { clientX: number; clientY: number }>>(
    new Map(),
  );

  const snapThreshold = (pointerType: string) =>
    (pointerType === "touch" ? 10 : SNAP_DISTANCE) / scale;

  const toCanvas = (clientX: number, clientY: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect || !scale) return { x: 0, y: 0 };
    return {
      x: (clientX - rect.left) / scale,
      y: (clientY - rect.top) / scale,
    };
  };

  const commitLive = (next: LiveObjectOverride | null) => {
    setLiveBox(next);
    onLiveTransform(next);
  };

  const handleBackgroundDown = (event: PointerEvent<HTMLDivElement>) => {
    if (playing) {
      pointersRef.current.clear();
      clock.pause();
      return;
    }
    pointersRef.current.set(event.pointerId, {
      clientX: event.clientX,
      clientY: event.clientY,
    });

    if (pointersRef.current.size === 2) {
      const currentGesture = gestureRef.current;
      if (
        currentGesture &&
        (currentGesture.mode === "resize" || currentGesture.mode === "rotate")
      ) {
        return;
      }
      const target = currentGesture?.object ?? selected;
      if (!target || target.id === editingTextId) return;
      const canPinch =
        target.kind !== "video" ||
        selected?.id === target.id ||
        target.id === movingId ||
        event.pointerType !== "touch";
      if (!canPinch) return;

      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture failures on synthetic or detached pointers.
      }
      const entries = Array.from(pointersRef.current.entries());
      const [id1, raw1] = entries[0]!;
      const [id2, raw2] = entries[1]!;
      const live: DesignObject = currentGesture
        ? { ...currentGesture.object, ...currentGesture.last }
        : target;
      let tight: {
        x: number;
        y: number;
        width: number;
        height: number;
      } | null = null;
      if (live.kind === "caption") {
        tight =
          currentGesture?.mode === "drag" && currentGesture.clampBox
            ? {
                ...currentGesture.clampBox,
                x: currentGesture.clampBox.x + (live.x - target.x),
                y: currentGesture.clampBox.y + (live.y - target.y),
              }
            : captionBlockBox(live, clock.time);
      }
      onSelect(target.id);
      setGuides([]);
      gestureRef.current = startPinch(
        target,
        live,
        toCanvas(raw1.clientX, raw1.clientY),
        toCanvas(raw2.clientX, raw2.clientY),
        [id1, id2],
        objects,
        width,
        tight,
      );
      return;
    }

    if (pointersRef.current.size > 2) return;

    const pt = toCanvas(event.clientX, event.clientY);

    const captionHit = hitCaptionAt(
      objects,
      pt.x,
      pt.y,
      timed,
      clock.time,
      duration,
      editingTextId,
      captionBlockBox,
    );
    if (captionHit) {
      const { object: captionObj, box } = captionHit;
      const wasSelected = selected?.id === captionObj.id;
      onSelect(captionObj.id);
      event.currentTarget.setPointerCapture(event.pointerId);
      gestureRef.current = {
        mode: "drag",
        pointerId: event.pointerId,
        object: captionObj,
        startX: pt.x,
        startY: pt.y,
        targets: objects.filter((o) => o.id !== captionObj.id).map(boundsOf),
        moved: false,
        wasSelected,
        clampBox: box,
        last: initialOverride(captionObj),
      };
      return;
    }

    const hit = hitObjectAt(
      objects,
      pt.x,
      pt.y,
      timed,
      clock.time,
      duration,
      editingTextId,
    );
    if (!hit) {
      onSelect(null);
      return;
    }

    const wasSelected = selected?.id === hit.id;
    onSelect(hit.id);
    const canDrag =
      hit.kind !== "video" ||
      wasSelected ||
      hit.id === movingId ||
      event.pointerType !== "touch";
    if (!canDrag) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    gestureRef.current = {
      mode: "drag",
      pointerId: event.pointerId,
      object: hit,
      startX: pt.x,
      startY: pt.y,
      targets: objects.filter((o) => o.id !== hit.id).map(boundsOf),
      moved: false,
      wasSelected,
      last: initialOverride(hit),
    };
  };

  const startHandle = (handle: HandleId, event: PointerEvent<Element>) => {
    if (!selected || playing) return;
    event.stopPropagation();
    rootRef.current?.setPointerCapture(event.pointerId);
    const pt = toCanvas(event.clientX, event.clientY);
    if (handle === "rotate") {
      gestureRef.current = startRotate(selected, pt, event.pointerId);
      return;
    }
    const tight =
      selected.kind === "caption"
        ? captionBlockBox(selected, clock.time)
        : null;
    gestureRef.current = startResize(
      selected,
      handle,
      pt,
      objects,
      width,
      tight,
      event.pointerId,
    );
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (playing) return;
    if (pointersRef.current.has(event.pointerId)) {
      pointersRef.current.set(event.pointerId, {
        clientX: event.clientX,
        clientY: event.clientY,
      });
    }
    const pt = toCanvas(event.clientX, event.clientY);
    const g = gestureRef.current;

    if (!g) {
      if (event.pointerType === "touch") return;
      const captionHit = hitCaptionAt(
        objects,
        pt.x,
        pt.y,
        timed,
        clock.time,
        duration,
        editingTextId,
        captionBlockBox,
      );
      if (captionHit) {
        setCursor("move");
        return;
      }
      const hit = hitObjectAt(
        objects,
        pt.x,
        pt.y,
        timed,
        clock.time,
        duration,
        editingTextId,
      );
      setCursor(hit ? "move" : "");
      return;
    }

    const canvas = { width, height };
    const threshold = snapThreshold(event.pointerType);

    if (g.mode === "pinch") {
      const raw1 = pointersRef.current.get(g.pointerIds[0]);
      const raw2 = pointersRef.current.get(g.pointerIds[1]);
      if (!raw1 || !raw2) return;
      const result = applyPinchMove(
        g,
        toCanvas(raw1.clientX, raw1.clientY),
        toCanvas(raw2.clientX, raw2.clientY),
        canvas,
        threshold,
      );
      setGuides(result.guides);
      g.last = result.next;
      commitLive(result.next);
      return;
    }

    if (g.pointerId !== event.pointerId) return;

    if (g.mode === "drag") {
      const result = applyDragMove(g, pt, canvas, scale, threshold);
      if (!result) return;
      g.moved = true;
      setCursor("grabbing");
      setGuides(result.guides);
      g.last = result.next;
      commitLive(result.next);
      return;
    }

    if (g.mode === "rotate") {
      const next = applyRotateMove(g, pt);
      g.last = next;
      commitLive(next);
      return;
    }

    if (g.mode === "resize") {
      const result = applyResizeMove(g, pt, canvas, threshold);
      setGuides(result.guides);
      g.last = result.next;
      commitLive(result.next);
    }
  };

  const finishGesture = (event: PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    const g = gestureRef.current;
    if (!g) return;
    if (g.mode === "pinch") {
      if (!g.pointerIds.includes(event.pointerId)) return;
    } else if (g.pointerId !== event.pointerId) {
      return;
    }

    gestureRef.current = null;
    setGuides([]);
    setCursor("");
    commitLive(null);

    // A handle pressed and let go without moving is not an edit: it must not leave a step in the history.
    if (g.mode !== "drag" || g.moved) {
      if (!overrideChanged(g.object, g.last)) return;
      onObjectChange({
        ...g.object,
        x: g.last.x,
        y: g.last.y,
        width: g.last.width,
        height: g.last.height,
        rotation: g.last.rotation,
      });
      return;
    }

    if (event.type === "pointerup" && g.wasSelected) {
      if (g.object.kind === "text" && onEditText) {
        onEditText(g.object.id);
      }
      if (g.object.kind === "caption") onEditCaptionPage?.(g.object);
    }
  };

  const onDoubleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (playing || !onEditText) return;
    const pt = toCanvas(event.clientX, event.clientY);
    const hit = hitObjectAt(
      objects,
      pt.x,
      pt.y,
      timed,
      clock.time,
      duration,
      editingTextId,
    );
    if (hit?.kind === "text") onEditText(hit.id);
  };

  return {
    guides,
    liveBox,
    cursor,
    handleBackgroundDown,
    startHandle,
    onPointerMove,
    finishGesture,
    onDoubleClick,
  };
}
