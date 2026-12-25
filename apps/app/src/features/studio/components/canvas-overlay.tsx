import { useRef, useSyncExternalStore } from "react";

import { useCanvasGesture } from "../hooks/use-canvas-gesture";
import type { Playhead } from "../hooks/use-playhead";
import { SELECTION_COLOR, activeSelectionBox } from "../model/canvas-geometry";
import { COARSE_POINTER } from "../model/pointer";
import { isVisibleAt } from "../model/timeline";
import type { CaptionObject } from "../objects/caption/caption-model";
import {
  captionActivePage,
  captionBlockBox,
} from "../objects/caption/caption-painter";
import type { IconObject } from "../objects/icon/icon-model";
import { definitionOf, type DesignObject } from "../objects/registry";
import type { TextObject } from "../objects/text/text-model";
import type { CaptionPageTarget } from "./design-canvas";
import type { LiveObjectOverride } from "./play-surface";
import { SelectionFloatingBar } from "./selection-floating-bar";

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
  onStyleText?: (text: TextObject) => void;
  onColorIcon?: (icon: IconObject) => void;
  onEditCaption?: (caption: CaptionObject) => void;
  onStyleCaption?: (caption: CaptionObject) => void;
  onDeleteObject?: (object: DesignObject) => void;
  onEditCaptionPage?: (hit: CaptionPageTarget) => void;
}

const CORNER_HANDLES = [
  ["top-left", 0, 0, "nwse-resize"],
  ["top-right", 1, 0, "nesw-resize"],
  ["bottom-left", 0, 1, "nesw-resize"],
  ["bottom-right", 1, 1, "nwse-resize"],
] as const;

/** Under this many pixels on screen a box has no handles on its top and bottom. */
const LOW_BOX = 64;

const EDGE_HANDLES = [
  ["top-center", 0.5, 0, true, "ns-resize"],
  ["bottom-center", 0.5, 1, true, "ns-resize"],
  ["middle-left", 0, 0.5, false, "ew-resize"],
  ["middle-right", 1, 0.5, false, "ew-resize"],
] as const;

/**
 * Pure DOM/SVG interaction overlay over `PixiSurface`: renders selection frames,
 * transform handles, snap guides, and the floating action bar.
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
  onStyleText,
  onColorIcon,
  onEditCaption,
  onStyleCaption,
  onDeleteObject,
  onEditCaptionPage,
}: CanvasOverlayProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  // The time only matters for a selected object that comes and goes or whose box follows the words;
  // otherwise the overlay would render sixty times a second while playing for nothing.
  const followsTime = selected ? timed || selected.kind === "caption" : false;
  const clockTime = useSyncExternalStore(clock.subscribe, () =>
    followsTime ? clock.time : 0,
  );

  // The words the caption shows right now, or its whole word list between two phrases.
  const editCaptionPage = (caption: CaptionObject) => {
    const page = captionActivePage(caption, clock.time);
    if (!page) return onEditCaption?.(caption);
    onEditCaptionPage?.({
      captionId: caption.id,
      startIndex: page.startIndex,
      count: page.count,
      text: page.text,
      box: page.box,
      fontSize: page.fontSize,
    });
  };

  const {
    guides,
    liveBox,
    cursor,
    handleBackgroundDown,
    startHandle,
    onPointerMove,
    finishGesture,
    onDoubleClick,
  } = useCanvasGesture({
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
    onEditCaptionPage: editCaptionPage,
  });

  const selectedVisible = selected
    ? !timed || isVisibleAt(selected, clockTime, duration)
    : false;
  const active = activeSelectionBox(
    selected,
    selectedVisible,
    editingTextId,
    liveBox,
    clockTime,
    captionBlockBox,
  );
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
      onDoubleClick={onDoubleClick}
    >
      {guides.length > 0 ? (
        <svg
          width={paper.width}
          height={paper.height}
          className="pointer-events-none absolute inset-0"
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

      {active && rules ? (
        <div
          data-testid="selection-frame"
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
          {CORNER_HANDLES.map(([id, fx, fy, hCursor]) => (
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
            ? EDGE_HANDLES.map(([id, fx, fy, horiz, hCursor]) => {
                const tall = active.height * scale;
                // On a low box they would lie over the corners and the words.
                if (horiz && tall < LOW_BOX) return null;
                const long = COARSE_POINTER ? 24 : 18;
                const w = horiz ? long : 6;
                const h = horiz
                  ? 6
                  : Math.max(10, Math.min(long, tall - handleSize - 4));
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

      {active && selected && !liveBox ? (
        <SelectionFloatingBar
          selected={selected}
          box={active}
          scale={scale}
          paper={paper}
          onEditText={onEditText}
          onStyleText={onStyleText}
          onColorIcon={onColorIcon}
          onEditCaptionPage={onEditCaptionPage ? editCaptionPage : undefined}
          onStyleCaption={onStyleCaption}
          onDeleteObject={onDeleteObject}
        />
      ) : null}
    </div>
  );
}
