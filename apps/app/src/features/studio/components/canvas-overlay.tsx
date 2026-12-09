import {
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from "react";
import {
  PaletteIcon,
  PencilSimpleLineIcon,
  TrashIcon,
} from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import type { Playhead } from "../hooks/use-playhead";
import { isLinked } from "../model/caption-link";
import { COARSE_POINTER } from "../model/pointer";
import {
  boundsOf,
  snapBounds,
  snapResize,
  type Box,
  type Bounds,
  type Guide,
} from "../model/snapping";
import { isVisibleAt } from "../model/timeline";
import type { CaptionObject } from "../objects/caption/caption-model";
import { captionBlockBox } from "../objects/caption/caption-painter";
import { definitionOf, type DesignObject } from "../objects/registry";
import type { CaptionWordTarget } from "./design-canvas";
import type { LiveObjectOverride } from "./play-surface";

const SELECTION_COLOR = "#3b82f6";
const SNAP_DISTANCE = 6;
const DRAG_THRESHOLD = 3;
const CAPTION_FRAME_PAD = 8;
const CAPTION_HIT_PAD = 10;
const ROTATION_SNAPS = [0, 45, 90, 135, 180, 225, 270, 315];
const ROTATION_SNAP_TOLERANCE = 5;

type HandleId =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "top-center"
  | "bottom-center"
  | "middle-left"
  | "middle-right"
  | "rotate";

interface CanvasOverlayProps {
  width: number;
  height: number;
  scale: number;
  paper: { width: number; height: number };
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
  onEditText?: (id: string) => void;
  onEditCaption?: (caption: CaptionObject) => void;
  onStyleCaption?: (caption: CaptionObject) => void;
  onDeleteObject?: (object: DesignObject) => void;
  hitCaptionWord?: (
    canvasX: number,
    canvasY: number,
    renderIfNeeded: boolean,
  ) => CaptionWordTarget | null;
  onEditCaptionWord?: (hit: CaptionWordTarget) => void;
}

const hitCaptionAt = (
  objects: readonly DesignObject[],
  cx: number,
  cy: number,
  timed: boolean,
  time: number,
  duration: number,
  editingId: string | null | undefined,
): {
  object: CaptionObject;
  box: { x: number; y: number; width: number; height: number };
} | null => {
  for (let i = objects.length - 1; i >= 0; i -= 1) {
    const object = objects[i];
    if (!object || object.kind !== "caption" || object.id === editingId) {
      continue;
    }
    if (timed && !isVisibleAt(object, time, duration)) continue;
    const box = captionBlockBox(object, time);
    if (!box) continue;
    if (
      cx >= box.x - CAPTION_HIT_PAD &&
      cx <= box.x + box.width + CAPTION_HIT_PAD &&
      cy >= box.y - CAPTION_HIT_PAD &&
      cy <= box.y + box.height + CAPTION_HIT_PAD
    ) {
      return { object, box };
    }
  }
  return null;
};

const hitObjectAt = (
  objects: readonly DesignObject[],
  cx: number,
  cy: number,
  timed: boolean,
  time: number,
  duration: number,
  editingTextId: string | null | undefined,
): DesignObject | undefined => {
  for (let i = objects.length - 1; i >= 0; i -= 1) {
    const object = objects[i];
    if (!object || isLinked(object) || object.id === editingTextId) continue;
    if (timed && !isVisibleAt(object, time, duration)) continue;
    const rad = (-object.rotation * Math.PI) / 180;
    const dx = cx - object.x;
    const dy = cy - object.y;
    const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
    const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
    if (
      Math.abs(lx) <= object.width / 2 &&
      Math.abs(ly) <= object.height / 2
    ) {
      return object;
    }
  }
  return undefined;
};

const snapAngle = (deg: number): number => {
  const norm = ((deg % 360) + 360) % 360;
  for (const snap of ROTATION_SNAPS) {
    if (Math.abs(norm - snap) <= ROTATION_SNAP_TOLERANCE) return snap;
  }
  return deg;
};

const resizeFromHandle = (
  base: Box,
  handle: Exclude<HandleId, "rotate">,
  dx: number,
  dy: number,
  minSize: number,
  maxSize: number,
  keepRatio: boolean,
): Box => {
  let left = base.x;
  let top = base.y;
  let right = base.x + base.width;
  let bottom = base.y + base.height;

  if (handle.includes("left")) left = Math.min(left + dx, right - minSize);
  if (handle.includes("right")) right = Math.max(right + dx, left + minSize);
  if (handle.includes("top")) top = Math.min(top + dy, bottom - minSize);
  if (handle.includes("bottom")) bottom = Math.max(bottom + dy, top + minSize);

  let width = Math.min(maxSize, right - left);
  let height = Math.min(maxSize, bottom - top);
  if (keepRatio && base.width > 0 && base.height > 0) {
    const ratio = base.width / base.height;
    if (width / height > ratio) width = height * ratio;
    else height = width / ratio;
    if (width < minSize) {
      width = minSize;
      height = width / ratio;
    }
    if (width > maxSize) {
      width = maxSize;
      height = width / ratio;
    }
    if (handle.includes("left")) left = right - width;
    if (handle.includes("top")) top = bottom - height;
  } else {
    if (handle.includes("left")) left = right - width;
    if (handle.includes("top")) top = bottom - height;
  }
  return { x: left, y: top, width, height, rotation: base.rotation };
};

/**
 * Pure DOM/SVG interaction overlay over `PixiSurface`: handles object selection, dragging,
 * resize/rotate handles, Canva-style tight caption selection/resizing, and snap guides.
 */
export function CanvasOverlay({
  width,
  height,
  scale,
  paper,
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
  onEditCaption,
  onStyleCaption,
  onDeleteObject,
  hitCaptionWord,
  onEditCaptionWord,
}: CanvasOverlayProps) {
  const { t } = useAppTranslate();
  const rootRef = useRef<HTMLDivElement>(null);
  const [guides, setGuides] = useState<Guide[]>([]);
  const [liveBox, setLiveBox] = useState<LiveObjectOverride | null>(null);
  const [cursor, setCursor] = useState<string>("");
  const clockTime = useSyncExternalStore(clock.subscribe, () => clock.time);

  const gestureRef = useRef<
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
        handle: Exclude<HandleId, "rotate">;
        startX: number;
        startY: number;
        baseBox: Box;
        captionBase?: {
          x: number;
          y: number;
          width: number;
          height: number;
          cx: number;
          cy: number;
        };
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
      }
    | null
  >(null);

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

    // Tight hit-test on visible caption text first (Canva-style: click selects, drag moves).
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
        last: {
          id: captionObj.id,
          x: captionObj.x,
          y: captionObj.y,
          width: captionObj.width,
          height: captionObj.height,
          rotation: captionObj.rotation,
        },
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
      last: {
        id: hit.id,
        x: hit.x,
        y: hit.y,
        width: hit.width,
        height: hit.height,
        rotation: hit.rotation,
      },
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
        last: {
          id: selected.id,
          x: selected.x,
          y: selected.y,
          width: selected.width,
          height: selected.height,
          rotation: selected.rotation,
        },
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
          last: {
            id: selected.id,
            x: selected.x,
            y: selected.y,
            width: selected.width,
            height: selected.height,
            rotation: selected.rotation,
          },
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
      last: {
        id: selected.id,
        x: selected.x,
        y: selected.y,
        width: selected.width,
        height: selected.height,
        rotation: selected.rotation,
      },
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
        if (
          selected?.id === captionHit.object.id &&
          onEditCaptionWord &&
          hitCaptionWord?.(pt.x, pt.y, false)
        ) {
          setCursor("text");
        } else {
          setCursor("move");
        }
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
      if (!hit) setCursor("");
      else if (hit.id === selected?.id) setCursor("move");
      else setCursor("pointer");
      return;
    }

    if (g.mode === "drag") {
      let dx = pt.x - g.startX;
      let dy = pt.y - g.startY;
      if (!g.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD / scale) return;
      g.moved = true;
      setCursor("grabbing");
      if (g.clampBox) {
        const minDx = CAPTION_FRAME_PAD - g.clampBox.x;
        const maxDx =
          width - CAPTION_FRAME_PAD - (g.clampBox.x + g.clampBox.width);
        const minDy = CAPTION_FRAME_PAD - g.clampBox.y;
        const maxDy =
          height - CAPTION_FRAME_PAD - (g.clampBox.y + g.clampBox.height);
        dx =
          minDx <= maxDx
            ? Math.min(Math.max(dx, minDx), maxDx)
            : (minDx + maxDx) / 2;
        dy =
          minDy <= maxDy
            ? Math.min(Math.max(dy, minDy), maxDy)
            : (minDy + maxDy) / 2;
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

      if (g.captionBase) {
        const r = snapped.box.width / g.baseBox.width;
        const newCx = snapped.box.x + snapped.box.width / 2;
        const newCy = snapped.box.y + snapped.box.height / 2;
        const next: LiveObjectOverride = {
          id: g.object.id,
          x: newCx - (g.captionBase.cx - g.captionBase.x) * r,
          y: newCy - (g.captionBase.cy - g.captionBase.y) * r,
          width: g.captionBase.width * r,
          height: g.captionBase.height * r,
          rotation: g.object.rotation,
        };
        g.last = next;
        commitLive(next);
        return;
      }

      const next: LiveObjectOverride = {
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

    // Tapping an already-selected caption word or text object opens inline editing (Canva-style 2nd tap).
    if (event.type === "pointerup" && g.wasSelected) {
      if (g.object.kind === "caption" && onEditCaptionWord && hitCaptionWord) {
        const pt = toCanvas(event.clientX, event.clientY);
        const word = hitCaptionWord(pt.x, pt.y, true);
        if (word) onEditCaptionWord(word);
        return;
      }
      if (g.object.kind === "text" && onEditText) {
        onEditText(g.object.id);
      }
    }
  };

  const selectedVisible = selected
    ? !timed || isVisibleAt(selected, clockTime, duration)
    : false;

  const active = (() => {
    if (
      playing ||
      !selected ||
      !selectedVisible ||
      selected.id === editingTextId
    ) {
      return null;
    }
    const base =
      liveBox && liveBox.id === selected.id ? liveBox : selected;
    if (selected.kind !== "caption") return base;
    const tight = captionBlockBox(selected, clockTime);
    if (!tight) return null;
    const r = base.width / selected.width;
    const cx =
      base.x + (tight.x + tight.width / 2 - selected.x) * r;
    const cy =
      base.y + (tight.y + tight.height / 2 - selected.y) * r;
    return {
      x: cx,
      y: cy,
      width: tight.width * r,
      height: tight.height * r,
      rotation: base.rotation,
    };
  })();

  const rules = selected ? definitionOf(selected).transform : undefined;
  const handleSize = COARSE_POINTER ? 14 : 10;

  return (
    <div
      ref={rootRef}
      className={
        playing
          ? "absolute inset-0 cursor-pointer touch-none select-none"
          : "absolute inset-0 touch-none select-none"
      }
      style={{ cursor: playing ? "pointer" : cursor }}
      onPointerDown={handleBackgroundDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishGesture}
      onPointerCancel={finishGesture}
      onDoubleClick={(event) => {
        if (playing) return;
        const pt = toCanvas(event.clientX, event.clientY);
        if (onEditCaptionWord && hitCaptionWord) {
          const word = hitCaptionWord(pt.x, pt.y, true);
          if (word) {
            onEditCaptionWord(word);
            return;
          }
        }
        if (!onEditText) return;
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
      }}
    >
      {/* Snap guides */}
      {guides.length > 0 ? (
        <svg
          width={paper.width}
          height={paper.height}
          className="pointer-events-none absolute inset-0 overflow-visible"
        >
          {guides.map((guide, index) =>
            guide.axis === "x" ? (
              <line
                key={`x-${index}`}
                x1={guide.position * scale}
                y1={0}
                x2={guide.position * scale}
                y2={paper.height}
                stroke={SELECTION_COLOR}
                strokeWidth={1}
                strokeDasharray="4 4"
              />
            ) : (
              <line
                key={`y-${index}`}
                x1={0}
                y1={guide.position * scale}
                x2={paper.width}
                y2={guide.position * scale}
                stroke={SELECTION_COLOR}
                strokeWidth={1}
                strokeDasharray="4 4"
              />
            ),
          )}
        </svg>
      ) : null}

      {/* Selection frame & transform handles */}
      {active && rules ? (
        <div
          className="pointer-events-none absolute"
          style={{
            left: (active.x - active.width / 2) * scale,
            top: (active.y - active.height / 2) * scale,
            width: active.width * scale,
            height: active.height * scale,
            transform: `rotate(${active.rotation}deg)`,
            border: `1.5px solid ${SELECTION_COLOR}`,
            borderRadius: selected?.kind === "caption" ? 6 : 0,
          }}
        >
          {(
            [
              ["top-left", 0, 0, "nwse-resize"],
              ["top-right", 1, 0, "nesw-resize"],
              ["bottom-left", 0, 1, "nesw-resize"],
              ["bottom-right", 1, 1, "nwse-resize"],
            ] as const
          ).map(([id, fx, fy, hCursor]) => (
            <div
              key={id}
              onPointerDown={(e) => startHandle(id, e)}
              className="pointer-events-auto absolute rounded-full bg-background shadow"
              style={{
                width: handleSize,
                height: handleSize,
                left: `calc(${fx * 100}% - ${handleSize / 2}px)`,
                top: `calc(${fy * 100}% - ${handleSize / 2}px)`,
                border: `1.5px solid ${SELECTION_COLOR}`,
                cursor: hCursor,
              }}
            />
          ))}
          {!rules.keepRatio
            ? (
                [
                  ["top-center", 0.5, 0, true, "ns-resize"],
                  ["bottom-center", 0.5, 1, true, "ns-resize"],
                  ["middle-left", 0, 0.5, false, "ew-resize"],
                  ["middle-right", 1, 0.5, false, "ew-resize"],
                ] as const
              ).map(([id, fx, fy, horiz, hCursor]) => {
                const w = horiz ? (COARSE_POINTER ? 24 : 18) : 6;
                const h = horiz ? 6 : COARSE_POINTER ? 24 : 18;
                return (
                  <div
                    key={id}
                    onPointerDown={(e) => startHandle(id, e)}
                    className="pointer-events-auto absolute rounded-full bg-background shadow"
                    style={{
                      width: w,
                      height: h,
                      left: `calc(${fx * 100}% - ${w / 2}px)`,
                      top: `calc(${fy * 100}% - ${h / 2}px)`,
                      border: `1.5px solid ${SELECTION_COLOR}`,
                      cursor: hCursor,
                    }}
                  />
                );
              })
            : null}
          {rules.rotate ? (
            <div
              onPointerDown={(e) => startHandle("rotate", e)}
              className="pointer-events-auto absolute left-1/2 rounded-full bg-background shadow"
              style={{
                width: handleSize,
                height: handleSize,
                top: -26,
                transform: "translateX(-50%)",
                border: `1.5px solid ${SELECTION_COLOR}`,
                cursor: "grab",
              }}
            />
          ) : null}
        </div>
      ) : null}

      {/* Quick floating bar above the selected object (Canva-style) */}
      {active && selected && !liveBox ? (
        <div
          className="pointer-events-auto absolute z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-pill border border-border-hairline bg-background/90 px-1.5 py-1 shadow-popover backdrop-blur-md"
          style={{
            left: Math.min(
              Math.max(active.x * scale, 72),
              Math.max(72, paper.width - 72),
            ),
            top:
              (active.y - active.height / 2) * scale > 48
                ? (active.y - active.height / 2) * scale - 42
                : Math.min(
                    paper.height - 40,
                    (active.y + active.height / 2) * scale + 10,
                  ),
          }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          {selected.kind === "caption" ? (
            <>
              {onEditCaption ? (
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  shape="pill"
                  aria-label={t("features.studio.caption.editWordsAction")}
                  onClick={() => onEditCaption(selected)}
                >
                  <PencilSimpleLineIcon aria-hidden />
                </Button>
              ) : null}
              {onStyleCaption ? (
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  shape="pill"
                  aria-label={t("features.studio.caption.style")}
                  onClick={() => onStyleCaption(selected)}
                >
                  <PaletteIcon aria-hidden />
                </Button>
              ) : null}
            </>
          ) : null}
          {selected.kind === "text" && onEditText ? (
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              shape="pill"
              aria-label={t("features.studio.dock.editText")}
              onClick={() => onEditText(selected.id)}
            >
              <PencilSimpleLineIcon aria-hidden />
            </Button>
          ) : null}
          {onDeleteObject ? (
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              shape="pill"
              aria-label={t("features.studio.dock.delete")}
              onClick={() => onDeleteObject(selected)}
            >
              <TrashIcon aria-hidden />
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
