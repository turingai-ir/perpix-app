import { useState } from "react";
import {
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  PauseIcon,
  PlayIcon,
  XIcon,
} from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import {
  usePlayheadTenths,
  usePlaying,
  type Playhead,
} from "../hooks/use-playhead";
import { MAX_DURATION, MIN_DURATION, formatTime } from "../model/timeline";
import type { DesignObject } from "../objects/registry";
import {
  MAX_ZOOM,
  MIN_ZOOM,
  ROW,
  TIMELINE_HEADER,
  ZOOM_STEP,
  clampZoom,
} from "../model/timeline-layout";
import { TimelineTracks } from "./timeline-tracks";

interface TimelinePanelProps {
  objects: readonly DesignObject[];
  duration: number;
  selectedId: string | null;
  playhead: Playhead;
  onSelect: (id: string) => void;
  onChange: (object: DesignObject) => void;
  onDurationChange: (duration: number) => void;
  onClose: () => void;
}

/** The timeline with its controls: play and pause, the time, the length of the design, and close. */
export function TimelinePanel({
  objects,
  duration,
  selectedId,
  playhead,
  onSelect,
  onChange,
  onDurationChange,
  onClose,
}: TimelinePanelProps) {
  const { t } = useAppTranslate();
  const playing = usePlaying(playhead);
  const [zoom, setZoom] = useState(MIN_ZOOM);

  return (
    <section
      aria-label={t("features.studioV2.timeline.title")}
      className="overflow-hidden rounded-card glass"
    >
      <header
        className="flex items-center gap-1 px-2"
        style={{ height: TIMELINE_HEADER }}
      >
        <Button
          size="icon-sm"
          variant="tinted"
          shape="pill"
          aria-label={t(
            playing
              ? "features.studioV2.timeline.pause"
              : "features.studioV2.timeline.play",
          )}
          onClick={playhead.toggle}
        >
          {playing ? (
            <PauseIcon weight="fill" aria-hidden />
          ) : (
            <PlayIcon weight="fill" aria-hidden />
          )}
        </Button>
        <TimeReadout playhead={playhead} duration={duration} />
        <Button
          size="icon-sm"
          variant="subtle"
          aria-label={t("features.studioV2.timeline.zoomOut")}
          disabled={zoom <= MIN_ZOOM}
          onClick={() => setZoom((current) => clampZoom(current / ZOOM_STEP))}
        >
          <MagnifyingGlassMinusIcon aria-hidden />
        </Button>
        <Button
          size="icon-sm"
          variant="subtle"
          aria-label={t("features.studioV2.timeline.zoomIn")}
          disabled={zoom >= MAX_ZOOM}
          onClick={() => setZoom((current) => clampZoom(current * ZOOM_STEP))}
        >
          <MagnifyingGlassPlusIcon aria-hidden />
        </Button>
        <Button
          size="icon-sm"
          variant="subtle"
          aria-label={t("features.studioV2.timeline.close")}
          onClick={onClose}
        >
          <XIcon aria-hidden />
        </Button>
      </header>
      {/* The length of the design is pulled out by its handle; this is the way to it for the keyboard. */}
      <div className="sr-only">
        <button
          type="button"
          disabled={duration <= MIN_DURATION}
          onClick={() => onDurationChange(duration - 1)}
        >
          {t("features.studioV2.timeline.shorter")}
        </button>
        <button
          type="button"
          disabled={duration >= MAX_DURATION}
          onClick={() => onDurationChange(duration + 1)}
        >
          {t("features.studioV2.timeline.longer")}
        </button>
      </div>
      {/* Without objects the ruler, the zoom and the end handle stay: the length of the design is still its own. */}
      <div className="relative">
        <TimelineTracks
          objects={objects}
          duration={duration}
          selectedId={selectedId}
          playhead={playhead}
          onSelect={onSelect}
          onChange={onChange}
          zoom={zoom}
          onZoomChange={setZoom}
          onDurationChange={onDurationChange}
        />
        {objects.length ? null : (
          <Typography
            variant="footnote"
            tone="muted"
            align="center"
            className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center px-3"
            style={{ height: ROW }}
          >
            {t("features.studioV2.timeline.empty")}
          </Typography>
        )}
      </div>
    </section>
  );
}

/**
 * The time as text. It is a component of its own so that the ten renders a second while playing are this one
 * line of text, and not the panel with its timeline.
 */
function TimeReadout({
  playhead,
  duration,
}: {
  playhead: Playhead;
  duration: number;
}) {
  const { t } = useAppTranslate();
  const tenths = usePlayheadTenths(playhead);

  return (
    <Typography
      render={<output />}
      variant="footnote"
      numeric
      aria-label={t("features.studioV2.timeline.time")}
      className="min-w-0 flex-1 truncate ps-1"
      dir="ltr"
    >
      {formatTime(tenths / 10)} / {formatTime(duration)}
    </Typography>
  );
}
