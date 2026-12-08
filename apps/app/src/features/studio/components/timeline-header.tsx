import {
  ArrowsInLineHorizontalIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
} from "@phosphor-icons/react";
import type { ReactNode } from "react";

import { Button } from "@perpix/ui/components/button";
import { Slider } from "@perpix/ui/components/slider";
import { useAppTranslate } from "@/shared/hooks";
import {
  MIN_ZOOM,
  TIMELINE_HEADER,
  ZOOM_STEP,
  clampZoom,
} from "../model/timeline-layout";

interface TimelineHeaderProps {
  zoom: number;
  onZoomChange: (zoom: number) => void;
  /** Makes the design as long as its objects and shows all of it. */
  onFit: () => void;
  /** The closest the timeline can zoom in, which a long design brings down. */
  maxZoom: number;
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
 * The timeline's bar: zoom and fit. Play/pause and time stay in the transport below, and it is
 * closed from there too, so the controls do not move when the timeline opens.
 */
export function TimelineHeader({
  zoom,
  onZoomChange,
  onFit,
  maxZoom,
}: TimelineHeaderProps) {
  const { t } = useAppTranslate();
  const key = (name: string) => t(`features.studio.timeline.${name}`);

  return (
    <header
      className="flex items-center justify-center gap-1 px-2"
      style={{ height: TIMELINE_HEADER }}
    >
      <Tool
        label={key("zoomOut")}
        disabled={zoom <= MIN_ZOOM}
        onClick={() => onZoomChange(clampZoom(zoom / ZOOM_STEP))}
      >
        <MagnifyingGlassMinusIcon aria-hidden />
      </Tool>
      {/* The slider runs on the zoom's logarithm, so each stretch of it zooms by the same factor. */}
      <Slider
        className="w-32 max-w-[40%]"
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
    </header>
  );
}
