import {
  MinusIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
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
import { TIMELINE_HEADER } from "../model/timeline-layout";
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
          aria-label={t("features.studioV2.timeline.shorter")}
          disabled={duration <= MIN_DURATION}
          onClick={() => onDurationChange(duration - 1)}
        >
          <MinusIcon aria-hidden />
        </Button>
        <Button
          size="icon-sm"
          variant="subtle"
          aria-label={t("features.studioV2.timeline.longer")}
          disabled={duration >= MAX_DURATION}
          onClick={() => onDurationChange(duration + 1)}
        >
          <PlusIcon aria-hidden />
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
      {objects.length ? (
        <TimelineTracks
          objects={objects}
          duration={duration}
          selectedId={selectedId}
          playhead={playhead}
          onSelect={onSelect}
          onChange={onChange}
        />
      ) : (
        <Typography
          variant="footnote"
          tone="muted"
          align="center"
          className="px-3 pb-3"
        >
          {t("features.studioV2.timeline.empty")}
        </Typography>
      )}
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
