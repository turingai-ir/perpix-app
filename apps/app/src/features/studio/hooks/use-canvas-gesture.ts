import { useRef, useState, type PointerEvent, type RefObject } from "react";

import type { LiveObjectOverride } from "../components/play-surface";
import {
  DRAG_THRESHOLD,
  SNAP_DISTANCE,
  clampCaptionDelta,
  hitCaptionAt,
  hitObjectAt,
  resizeFromHandle,
  resolveCaptionResize,
  snapAngle,
  type CaptionBase,
  type HandleId,
  type ResizeHandleId,
} from "../model/canvas-geometry";
import {
  boundsOf,
  snapBounds,
  snapResize,
  type Box,
  type Bounds,
  type Guide,
} from "../model/snapping";
import { captionBlockBox } from "../objects/caption/caption-painter";
import { definitionOf, type DesignObject } from "../objects/registry";
import type { Playhead } from "./use-playhead";

type GestureState =
  | {
      mode: "drag";
      object: DesignObject;
      startX: number;
      startY: number;
      targets: Bounds[];
      moved: boolean;
      wasSelected: boolean;
      clampBox?: { x: number; y: number; width: number; height: number };
      last: LiveObjectOverride;
    }
  | {
      mode: "resize";
      object: DesignObject;
      handle: ResizeHandleId;
      startX: number;
      startY: number;
      baseBox: Box;
      captionBase?: CaptionBase;
      targets: Bounds[];
      keepRatio: boolean;
      minSize: number;
      maxSize: number;
      last: LiveObjectOverride;
    }
  | {
      mode: "rotate";
      object: DesignObject;
      startAngle: number;
      baseRotation: number;
      last: LiveObjectOverride;
    };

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
}

const initialOverride = (object: DesignObject): LiveObjectOverride => ({
  id: object.id,
  x: object.x,
  y: object.y,
  width: object.width,
  height: object.height,
  rotation: object.rotation,
});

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
}: UseCanvasGestureOptions) {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [liveBox, setLiveBox] = useState<LiveObjectOverride | null>(null);
  const [cursor, setCursor] = useState<string>("");
  const gestureRef = useRef<GestureState | null>(null);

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
      clock.pause();
      return;
    }
    const pt = toCanvas(event.clientX, event.clientY);

    const captionHit = hitCaptionAt(
      objects,
      pt.x,
      pt.y,
      timed,
      clock.time,
      duration,
      editingTextId,
    );
    if (captionHit) {
      const { object: captionObj, box } = captionHit;
      const wasSelected = selected?.id === captionObj.id;
      onSelect(captionObj.id);
      event.currentTarget.setPointerCapture(event.pointerId);
      gestureRef.current = {
        mode: "drag",
        object: captionObj,
        startX: pt.x,
        startY: pt.y,
        targets: [],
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
    const rules = definitionOf(selected).transform;

    if (handle === "rotate") {
      const startAngle =
        (Math.atan2(pt.y - selected.y, pt.x - selected.x) * 180) / Math.PI;
      gestureRef.current = {
        mode: "rotate",
        object: selected,
        startAngle,
        baseRotation: selected.rotation,
        last: initialOverride(selected),
      };
      return;
    }

    if (selected.kind === "caption") {
      const tight = captionBlockBox(selected, clock.time);
      if (tight) {
        const minObjW = Math.max(rules.minSize, width * 0.45);
        const maxObjW = width * 1.6;
        gestureRef.current = {
          mode: "resize",
          object: selected,
          handle,
          startX: pt.x,
          startY: pt.y,
          baseBox: { ...tight, rotation: 0 },
          captionBase: {
            x: selected.x,
            y: selected.y,
            width: selected.width,
            height: selected.height,
            cx: tight.x + tight.width / 2,
            cy: tight.y + tight.height / 2,
          },
          targets: [],
          keepRatio: true,
          minSize: tight.width * (minObjW / selected.width),
          maxSize: tight.width * (maxObjW / selected.width),
          last: initialOverride(selected),
        };
        return;
      }
    }

    gestureRef.current = {
      mode: "resize",
      object: selected,
      handle,
      startX: pt.x,
      startY: pt.y,
      baseBox: {
        x: selected.x - selected.width / 2,
        y: selected.y - selected.height / 2,
        width: selected.width,
        height: selected.height,
        rotation: selected.rotation,
      },
      targets: objects.filter((o) => o.id !== selected.id).map(boundsOf),
      keepRatio: rules.keepRatio,
      minSize: rules.minSize,
      maxSize: Infinity,
      last: initialOverride(selected),
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (playing) return;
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
      const snapped = g.clampBox
        ? { dx: 0, dy: 0, guides: [] as Guide[] }
        : snapBounds(
            boundsOf({ ...g.object, x: rawX, y: rawY }),
            g.targets,
            { width, height },
            SNAP_DISTANCE / scale,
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
        SNAP_DISTANCE / scale,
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
    const g = gestureRef.current;
    gestureRef.current = null;
    setGuides([]);
    setCursor("");
    commitLive(null);

    if (!g) return;
    if (g.mode !== "drag" || g.moved) {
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
    }
  };

  const onDoubleClick = (event: PointerEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>) => {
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
