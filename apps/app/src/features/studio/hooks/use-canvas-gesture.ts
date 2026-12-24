import {
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from "react";

import {
  DRAG_THRESHOLD,
  SNAP_DISTANCE,
  clampCaptionDelta,
  hitCaptionAt,
  hitObjectAt,
  resizeFromHandle,
  resolveCaptionResize,
  snapAngle,
  type HandleId,
  type LiveObjectOverride,
} from "../model/canvas-geometry";
import {
  boundsOf,
  snapBounds,
  snapResize,
  type Bounds,
  type Guide,
} from "../model/snapping";
import type { CaptionObject } from "../objects/caption/caption-model";
import { captionBlockBox } from "../objects/caption/caption-painter";
import type { DesignObject } from "../objects/registry";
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

    if (g.mode === "pinch") {
      const raw1 = pointersRef.current.get(g.pointerIds[0]);
      const raw2 = pointersRef.current.get(g.pointerIds[1]);
      if (!raw1 || !raw2) return;
      const p1 = toCanvas(raw1.clientX, raw1.clientY);
      const p2 = toCanvas(raw2.clientX, raw2.clientY);
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      const ratio = g.baseBox.width / Math.max(g.baseBox.height, 1);
      const rawWidth = Math.min(
        Math.max(g.baseBox.width * (dist / g.startDist), g.minSize),
        g.maxSize,
      );
      const rawHeight = rawWidth / ratio;
      const cx = Math.min(
        Math.max(g.baseBox.x + g.baseBox.width / 2 + (mid.x - g.startMid.x), 0),
        width,
      );
      const cy = Math.min(
        Math.max(
          g.baseBox.y + g.baseBox.height / 2 + (mid.y - g.startMid.y),
          0,
        ),
        height,
      );
      const movingBounds: Bounds = {
        left: cx - rawWidth / 2,
        right: cx + rawWidth / 2,
        top: cy - rawHeight / 2,
        bottom: cy + rawHeight / 2,
      };
      const snapped = snapBounds(
        movingBounds,
        g.targets,
        { width, height },
        snapThreshold(event.pointerType),
      );
      setGuides(snapped.guides);
      const snappedBox = {
        x: movingBounds.left + snapped.dx,
        y: movingBounds.top + snapped.dy,
        width: rawWidth,
        height: rawHeight,
        rotation: g.baseBox.rotation,
      };
      const next: LiveObjectOverride = g.captionBase
        ? resolveCaptionResize(
            snappedBox,
            g.baseBox,
            g.captionBase,
            g.object.id,
            g.object.rotation,
          )
        : {
            id: g.object.id,
            x: snappedBox.x + snappedBox.width / 2,
            y: snappedBox.y + snappedBox.height / 2,
            width: snappedBox.width,
            height: snappedBox.height,
            rotation: g.object.rotation,
          };
      g.last = next;
      commitLive(next);
      return;
    }

    if (g.pointerId !== event.pointerId) return;

    if (g.mode === "drag") {
      let dx = pt.x - g.startX;
      let dy = pt.y - g.startY;
      if (!g.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD / scale) return;
      g.moved = true;
      setCursor("grabbing");
      if (g.clampBox) {
        ({ dx, dy } = clampCaptionDelta(dx, dy, g.clampBox, width, height));
      }
      const rawX = g.object.x + dx;
      const rawY = g.object.y + dy;
      const threshold = snapThreshold(event.pointerType);
      const snapped = g.clampBox
        ? snapBounds(
            {
              left: g.clampBox.x + dx,
              right: g.clampBox.x + dx + g.clampBox.width,
              top: g.clampBox.y + dy,
              bottom: g.clampBox.y + dy + g.clampBox.height,
            },
            g.targets,
            { width, height },
            threshold,
          )
        : snapBounds(
            boundsOf({ ...g.object, x: rawX, y: rawY }),
            g.targets,
            { width, height },
            threshold,
          );
      setGuides(snapped.guides);
      const next: LiveObjectOverride = {
        ...g.last,
        x: rawX + snapped.dx,
        y: rawY + snapped.dy,
      };
      g.last = next;
      commitLive(next);
      return;
    }

    if (g.mode === "rotate") {
      const angle =
        (Math.atan2(pt.y - g.object.y, pt.x - g.object.x) * 180) / Math.PI;
      const next: LiveObjectOverride = {
        ...g.last,
        rotation: snapAngle(g.baseRotation + (angle - g.startAngle)),
      };
      g.last = next;
      commitLive(next);
      return;
    }

    if (g.mode === "resize") {
      const raw = resizeFromHandle(
        g.baseBox,
        g.handle,
        pt.x - g.startX,
        pt.y - g.startY,
        g.minSize,
        g.maxSize,
        g.keepRatio,
      );
      const snapped = snapResize(
        g.baseBox,
        raw,
        g.keepRatio,
        g.targets,
        { width, height },
        snapThreshold(event.pointerType),
      );
      setGuides(snapped.guides);

      const next: LiveObjectOverride = g.captionBase
        ? resolveCaptionResize(
            snapped.box,
            g.baseBox,
            g.captionBase,
            g.object.id,
            g.object.rotation,
          )
        : {
            id: g.object.id,
            x: snapped.box.x + snapped.box.width / 2,
            y: snapped.box.y + snapped.box.height / 2,
            width: snapped.box.width,
            height: snapped.box.height,
            rotation: g.object.rotation,
          };
      g.last = next;
      commitLive(next);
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
    const changed =
      g.last.x !== g.object.x ||
      g.last.y !== g.object.y ||
      g.last.width !== g.object.width ||
      g.last.height !== g.object.height ||
      g.last.rotation !== g.object.rotation;
    if (g.mode !== "drag" || g.moved) {
      if (!changed) return;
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
