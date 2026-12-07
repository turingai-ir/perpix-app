import {
  ArrowCounterClockwiseIcon,
  ArrowsInLineHorizontalIcon,
  CopyIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  PauseIcon,
  PlayIcon,
  ScissorsIcon,
  StackMinusIcon,
  StackPlusIcon,
  TrashIcon,
  XIcon,
} from "@phosphor-icons/react";
import type { ReactNode } from "react";

import { Button } from "@perpix/ui/components/button";
import { Slider } from "@perpix/ui/components/slider";
import { useAppTranslate } from "@/shared/hooks";
import type { ClipActions } from "../hooks/use-clip-actions";
import {
  usePlayheadTenths,
  usePlaying,
  type Playhead,
} from "../hooks/use-playhead";
import { canSplitAt } from "../model/clip-edits";
import type { DesignObject } from "../objects/registry";
import {
  MIN_ZOOM,
  TIMELINE_HEADER,
  ZOOM_STEP,
  clampZoom,
} from "../model/timeline-layout";
import { TimeReadout } from "./time-readout";

interface TimelineHeaderProps {
  playhead: Playhead;
  duration: number;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  /** Makes the design as long as its objects and shows all of it. */
  onFit: () => void;
  /** The closest the timeline can zoom in, which a long design brings down. */
  maxZoom: number;
  actions: ClipActions;
  onDelete: () => void;
  onClose: () => void;
}

/**
 * On a phone the bar keeps play, the time, the zoom, cut and copy. The rest is elsewhere there: a clip changes
 * layer by dragging it to another row, the dock deletes it, and a pinch zooms out to the whole design.
 */
const WIDE_ONLY = "hidden sm:inline-flex";

const Tool = ({
  label,
  onClick,
  disabled,
  children,
  className,
}: {
  label: string;
  className?: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) => (
  <Button
    size="icon-sm"
    variant="ghost"
    aria-label={label}
    title={label}
    disabled={disabled}
    onClick={onClick}
    className={className}
  >
    {children}
  </Button>
);

/**
 * Whether a cut is possible depends on the time, which moves ten times a second while playing. It is a component
 * of its own so that those renders are this one button, and not the whole bar.
 */
function SplitTool({
  playhead,
  selected,
  label,
  onClick,
}: {
  playhead: Playhead;
  selected: DesignObject;
  label: string;
  onClick: () => void;
}) {
  const time = usePlayheadTenths(playhead) / 10;
  return (
    <Tool
      label={label}
      disabled={!canSplitAt(selected, time)}
      onClick={onClick}
    >
      <ScissorsIcon aria-hidden />
    </Tool>
  );
}

/**
 * The timeline's bar: play and the time on one side; the tools for the selected clip (cut at the playhead, copy,
 * layer up and down, delete) in the middle; the zoom (a slider between its buttons, and fit) and close on the
 * other. On a narrow screen the middle scrolls sideways rather than squeezing the buttons.
 */
export function TimelineHeader({
  playhead,
  duration,
  zoom,
  onZoomChange,
  onFit,
  maxZoom,
  actions,
  onDelete,
  onClose,
}: TimelineHeaderProps) {
  const { t } = useAppTranslate();
  const playing = usePlaying(playhead);
  const { selected } = actions;
  const key = (name: string) => t(`features.studio.timeline.${name}`);

  return (
    <header
      className="flex items-center gap-1 px-2"
      style={{ height: TIMELINE_HEADER }}
    >
      <TimeReadout playhead={playhead} duration={duration} />
      <div className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 overflow-x-auto sm:flex">
        {selected ? (
          <>
            <SplitTool
              playhead={playhead}
              selected={selected}
              label={key("split")}
              onClick={actions.split}
            />
            <Tool label={key("duplicate")} onClick={actions.duplicate}>
              <CopyIcon aria-hidden />
            </Tool>
            {actions.restore ? (
              <Tool label={key("restore")} onClick={actions.restore}>
                <ArrowCounterClockwiseIcon aria-hidden />
              </Tool>
            ) : null}
            <Tool
              className={WIDE_ONLY}
              label={key("raise")}
              disabled={!actions.canRaise}
              onClick={actions.raise}
            >
              <StackPlusIcon aria-hidden />
            </Tool>
            <Tool
              className={WIDE_ONLY}
              label={key("lower")}
              disabled={!actions.canLower}
              onClick={actions.lower}
            >
              <StackMinusIcon aria-hidden />
            </Tool>
            <Tool
              className={WIDE_ONLY}
              label={key("delete")}
              onClick={onDelete}
            >
              <TrashIcon aria-hidden />
            </Tool>
          </>
        ) : null}
      </div>
      <Tool
        label={key("zoomOut")}
        disabled={zoom <= MIN_ZOOM}
        onClick={() => onZoomChange(clampZoom(zoom / ZOOM_STEP))}
      >
        <MagnifyingGlassMinusIcon aria-hidden />
      </Tool>
      {/* The slider runs on the zoom's logarithm, so each stretch of it zooms by the same factor. */}
      <Slider
        className="hidden w-24 sm:flex"
        aria-label={key("zoom")}
        min={Math.log(MIN_ZOOM)}
        max={Math.log(maxZoom)}
        step={0.01}
        value={Math.log(zoom)}
        haptic={false}
        onValueChange={(value) => {
          const next = Array.isArray(value) ? value[0] : value;
          if (typeof next === "number")
            onZoomChange(clampZoom(Math.exp(next), maxZoom));
        }}
      />
      <Tool
        label={key("zoomIn")}
        disabled={zoom >= maxZoom}
        onClick={() => onZoomChange(clampZoom(zoom * ZOOM_STEP, maxZoom))}
      >
        <MagnifyingGlassPlusIcon aria-hidden />
      </Tool>
      <Tool label={key("fit")} onClick={onFit}>
        <ArrowsInLineHorizontalIcon aria-hidden />
      </Tool>
      <Tool label={key("close")} onClick={onClose}>
        <XIcon aria-hidden />
      </Tool>
      {/* Last in the bar, which is its left edge in a right-to-left language. */}
      <Button
        size="icon-sm"
        variant="tinted"
        shape="pill"
        aria-label={key(playing ? "pause" : "play")}
        onClick={playhead.toggle}
      >
        {playing ? (
          <PauseIcon weight="fill" aria-hidden />
        ) : (
          <PlayIcon weight="fill" aria-hidden />
        )}
      </Button>
    </header>
  );
}
