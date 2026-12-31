import {
  ChevronDownIcon,
  ChevronsRightLeftIcon,
  PauseIcon,
  PlayIcon,
  ZoomOutIcon,
  ZoomInIcon,
} from "@animateicons/react/lucide";
import type { ReactNode } from "react";

import { Button } from "@perpix/ui/components/button";
import { Slider } from "@perpix/ui/components/slider";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { usePlaying, type Playhead } from "../hooks/use-playhead";
import {
  MIN_ZOOM,
  TIMELINE_HEADER,
  ZOOM_STEP,
  clampZoom,
} from "../model/timeline-layout";
import { PlaybackSpeedButton } from "./playback-speed-button";
import { StudioTooltip } from "./studio-tooltip";
import { TimeReadout } from "./time-readout";
import type { TimelineReach } from "../hooks/use-timeline-reach";

interface TimelineHeaderProps {
  playhead: Playhead;
  duration: number;
  zoom: number;
  reach: TimelineReach;
  onZoomChange: (zoom: number) => void;
  /** Makes the design as long as its objects and shows all of it. */
  onFit: () => void;
  onClose?: () => void;
  /** The closest the timeline can zoom in, which a long design brings down. */
  maxZoom: number;
}

const Tool = ({
  label,
  tooltip,
  onClick,
  disabled,
  children,
  className,
}: {
  label: string;
  tooltip: string;
  className?: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) => (
  <StudioTooltip content={tooltip}>
    <span className="inline-flex">
      <Button
        size="icon-xs"
        variant="ghost"
        shape="pill"
        aria-label={label}
        aria-description={tooltip}
        disabled={disabled}
        onClick={onClick}
        className={className}
      >
        {children}
      </Button>
    </span>
  </StudioTooltip>
);

/**
 * The timeline's compact bar: play/pause, time, live cut guidance, zoom, fit, and collapse.
 */
export function TimelineHeader({
  playhead,
  duration,
  zoom,
  reach,
  onZoomChange,
  onFit,
  onClose,
  maxZoom,
}: TimelineHeaderProps) {
  const { t } = useAppTranslate();
  const playing = usePlaying(playhead);
  const key = (name: string) => t(`features.studio.timeline.${name}`);
  const hint = (name: string) => t(`features.studio.dock.hints.${name}`);

  return (
    <header
      dir="ltr"
      className="flex items-center justify-between gap-2 border-b border-foreground/[0.08] px-3"
      style={{ height: TIMELINE_HEADER }}
    >
      <div className="flex shrink-0 items-center gap-2">
        <StudioTooltip content={hint("playPause")}>
          <Button
            size="icon-xs"
            variant="ghost"
            shape="pill"
            className="size-8"
            aria-label={key(playing ? "pause" : "play")}
            aria-description={hint("playPause")}
            onClick={playhead.toggle}
          >
            {playing ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}
          </Button>
        </StudioTooltip>
        <TimeReadout
          playhead={playhead}
          duration={duration}
          className="flex-none shrink-0 ps-0 tabular-nums"
        />
        <PlaybackSpeedButton playhead={playhead} />
      </div>

      {reach !== "cut" ? (
        <Typography
          render={<output />}
          dir="rtl"
          variant="caption"
          tone="muted"
          truncate
          className="hidden min-w-0 flex-1 text-center md:block"
        >
          {hint(reach === "none" ? "noClip" : "needPlayheadInside")}
        </Typography>
      ) : (
        <div className="hidden flex-1 md:block" />
      )}

      <div className="flex min-w-0 items-center gap-1">
        <div className="hidden items-center gap-1 sm:flex short:hidden">
          <Tool
            label={key("zoomOut")}
            tooltip={hint("zoomOut")}
            disabled={zoom <= MIN_ZOOM}
            onClick={() => onZoomChange(clampZoom(zoom / ZOOM_STEP))}
          >
            <ZoomOutIcon aria-hidden />
          </Tool>
          {/* The slider runs on the zoom's logarithm, so each stretch of it zooms by the same factor. */}
          <Slider
            // Time and its zoom run left to right, like the buttons beside it.
            dir="ltr"
            className="w-28"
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
            tooltip={hint("zoomIn")}
            disabled={zoom >= maxZoom}
            onClick={() => onZoomChange(clampZoom(zoom * ZOOM_STEP, maxZoom))}
          >
            <ZoomInIcon aria-hidden />
          </Tool>
        </div>
        <Tool label={key("fit")} tooltip={hint("fit")} onClick={onFit}>
          <ChevronsRightLeftIcon aria-hidden />
        </Tool>
        {onClose ? (
          <StudioTooltip content={hint("timelineClose")}>
            <Button
              size="icon-xs"
              variant="ghost"
              shape="pill"
              className="size-8"
              aria-label={key("toggle")}
              aria-description={hint("timelineClose")}
              onClick={onClose}
            >
              <ChevronDownIcon aria-hidden />
            </Button>
          </StudioTooltip>
        ) : null}
      </div>
    </header>
  );
}
