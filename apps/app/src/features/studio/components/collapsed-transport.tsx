import { FilmIcon, PauseIcon, PlayIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Slider } from "@perpix/ui/components/slider";
import { useAppTranslate } from "@/shared/hooks";
import {
  usePlayheadTenths,
  usePlaying,
  type Playhead,
} from "../hooks/use-playhead";
import { PlaybackSpeedButton } from "./playback-speed-button";
import { StudioTooltip } from "./studio-tooltip";
import { TimeReadout } from "./time-readout";

interface CollapsedTransportProps {
  playhead: Playhead;
  duration: number;
  /** Whether the full timeline is open above; the transport itself looks and sits the same either way. */
  timelineOpen?: boolean;
  onToggleTimeline: () => void;
}

/**
 * Playback scrubber above the dock: Play/Pause, scrubbing and time. It stays exactly as it is while
 * the full timeline is open (that only adds its tracks above), so nothing the user knows moves.
 */
export function CollapsedTransport({
  playhead,
  duration,
  timelineOpen = false,
  onToggleTimeline,
}: CollapsedTransportProps) {
  const { t } = useAppTranslate();
  const playing = usePlaying(playhead);
  const tenths = usePlayheadTenths(playhead);
  const current = Math.min(tenths / 10, duration);

  return (
    <div
      dir="ltr"
      data-testid="collapsed-transport"
      data-glass
      className="flex w-full items-center gap-2 rounded-full glass px-2 py-2 sm:gap-3 sm:px-3"
    >
      <StudioTooltip content={t("features.studio.dock.hints.playPause")}>
        <Button
          size="icon-sm"
          variant="glass"
          shape="pill"
          className="shrink-0"
          aria-label={t(
            playing
              ? "features.studio.timeline.pause"
              : "features.studio.timeline.play",
          )}
          aria-description={t("features.studio.dock.hints.playPause")}
          onClick={playhead.toggle}
        >
          {playing ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}
        </Button>
      </StudioTooltip>
      <Slider
        dir="ltr"
        min={0}
        max={Math.max(duration, 0.1)}
        step={0.1}
        value={current}
        haptic={false}
        aria-label={t("features.studio.timeline.time")}
        className="min-w-0 flex-1 px-3"
        onValueChange={(value) => {
          const next = Array.isArray(value) ? value[0] : value;
          if (typeof next !== "number") return;
          if (playhead.playing) playhead.pause();
          playhead.seek(next);
        }}
      />
      <TimeReadout
        playhead={playhead}
        duration={duration}
        className="flex-none shrink-0 ps-0 tabular-nums"
      />
      <PlaybackSpeedButton playhead={playhead} />
      <StudioTooltip
        content={t(
          timelineOpen
            ? "features.studio.dock.hints.timelineClose"
            : "features.studio.dock.hints.timelineOpen",
        )}
      >
        <Button
          size="icon-sm"
          variant="ghost"
          shape="pill"
          className="shrink-0"
          aria-label={t("features.studio.timeline.toggle")}
          aria-description={t(
            timelineOpen
              ? "features.studio.dock.hints.timelineClose"
              : "features.studio.dock.hints.timelineOpen",
          )}
          aria-pressed={timelineOpen}
          onClick={onToggleTimeline}
        >
          <FilmIcon aria-hidden />
        </Button>
      </StudioTooltip>
    </div>
  );
}
