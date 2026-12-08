import {
  ArrowsInLineHorizontalIcon,
  CaretDownIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  PauseIcon,
  PlayIcon,
} from "@phosphor-icons/react";
import type { ReactNode } from "react";

import { Button } from "@perpix/ui/components/button";
import { Slider } from "@perpix/ui/components/slider";
import { useAppTranslate } from "@/shared/hooks";
import { usePlaying, type Playhead } from "../hooks/use-playhead";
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
  onClose: () => void;
}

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
 * The timeline's bar: play/pause and time readout on the start, and zoom, fit, and collapse on the
 * end. Clip edits live in the bottom dock so neither bar duplicates or hides actions on a phone.
 */
export function TimelineHeader({
  playhead,
  duration,
  zoom,
  onZoomChange,
  onFit,
  maxZoom,
  onClose,
}: TimelineHeaderProps) {
  const { t } = useAppTranslate();
  const playing = usePlaying(playhead);
  const key = (name: string) => t(`features.studio.timeline.${name}`);

  return (
    <header
      className="flex items-center gap-1 px-2"
      style={{ height: TIMELINE_HEADER }}
    >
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
      <TimeReadout playhead={playhead} duration={duration} />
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
        <CaretDownIcon aria-hidden />
      </Tool>
    </header>
  );
}
