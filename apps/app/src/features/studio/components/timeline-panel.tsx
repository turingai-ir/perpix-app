import { useState } from "react";

import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import type { ClipActions } from "../hooks/use-clip-actions";
import type { Playhead } from "../hooks/use-playhead";
import {
  DEFAULT_DURATION,
  MAX_DURATION,
  MIN_DURATION,
  endOf,
} from "../model/timeline";
import type { DesignObject } from "../objects/registry";
import { MAX_ZOOM, ROW, clampZoom } from "../model/timeline-layout";
import { TimelineHeader } from "./timeline-header";
import { TimelineTracks } from "./timeline-tracks";

interface TimelinePanelProps {
  designId: string;
  objects: readonly DesignObject[];
  duration: number;
  selectedId: string | null;
  playhead: Playhead;
  onSelect: (id: string) => void;
  onChange: (object: DesignObject) => void;
  onDurationChange: (duration: number) => void;
  onClose?: () => void;
  /** Omits outer card glass when unified inside the bottom editor tray. */
  embedded?: boolean;
  actions: ClipActions;
}

/** The timeline with its controls: zoom, fit, and the length of the design. */
export function TimelinePanel({
  designId,
  objects,
  duration,
  selectedId,
  playhead,
  onSelect,
  onChange,
  onDurationChange,
  onClose,
  embedded = false,
  actions,
}: TimelinePanelProps) {
  const { t } = useAppTranslate();
  // It opens with the whole design in view, and never closer than five seconds across.
  const [zoom, setZoom] = useState(() =>
    clampZoom(Math.min(1, DEFAULT_DURATION / duration)),
  );
  // The tracks say how close a design this long can be zoomed in, which depends on how wide they are.
  const [maxZoom, setMaxZoom] = useState(MAX_ZOOM);
  const shownZoom = Math.min(zoom, maxZoom);
  // The design is made as long as what is in it, and all of it is shown: the way back after pulling and zooming.
  const fit = () => {
    const end = objects.reduce(
      (end, object) => Math.max(end, endOf(object)),
      0,
    );
    const length = Math.min(Math.max(end, MIN_DURATION), MAX_DURATION);
    if (length !== duration) onDurationChange(length);
    setZoom(clampZoom(DEFAULT_DURATION / length, maxZoom));
  };

  return (
    <section
      aria-label={t("features.studio.timeline.title")}
      className={
        embedded ? "overflow-hidden" : "overflow-hidden rounded-card glass"
      }
    >
      <TimelineHeader
        playhead={playhead}
        duration={duration}
        zoom={shownZoom}
        onZoomChange={setZoom}
        onFit={fit}
        onClose={onClose}
        maxZoom={maxZoom}
      />
      {/* The length of the design is pulled out by its handle; this is the way to it for the keyboard. */}
      <div className="sr-only">
        <button
          type="button"
          disabled={duration <= MIN_DURATION}
          onClick={() => onDurationChange(duration - 1)}
        >
          {t("features.studio.timeline.shorter")}
        </button>
        <button
          type="button"
          disabled={duration >= MAX_DURATION}
          onClick={() => onDurationChange(duration + 1)}
        >
          {t("features.studio.timeline.longer")}
        </button>
      </div>
      {/* Without objects the ruler, the zoom and the end handle stay: the length of the design is still its own. */}
      <div className="relative">
        <TimelineTracks
          designId={designId}
          objects={objects}
          duration={duration}
          selectedId={selectedId}
          playhead={playhead}
          onSelect={onSelect}
          onChange={onChange}
          zoom={shownZoom}
          onZoomLimit={setMaxZoom}
          onZoomChange={setZoom}
          onDurationChange={onDurationChange}
          onMoveToLayer={actions.moveTo}
          onResize={actions.resize}
        />
        {objects.length ? null : (
          <Typography
            variant="footnote"
            tone="muted"
            align="center"
            className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center px-3"
            style={{ height: ROW }}
          >
            {t("features.studio.timeline.empty")}
          </Typography>
        )}
      </div>
    </section>
  );
}
