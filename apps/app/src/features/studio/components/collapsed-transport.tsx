import { FilmStripIcon, PauseIcon, PlayIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { Slider } from "@perpix/ui/components/slider";
import { useAppTranslate } from "@/shared/hooks";
import {
  usePlayheadTenths,
  usePlaying,
  type Playhead,
} from "../hooks/use-playhead";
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
      className="flex w-full items-center gap-3 rounded-panel border border-border-hairline glass px-2.5 py-1.5"
    >
      <Button
        size="icon-sm"
        variant="tinted"
        shape="pill"
        className="shrink-0"
        aria-label={t(
          playing
            ? "features.studio.timeline.pause"
            : "features.studio.timeline.play",
        )}
        onClick={playhead.toggle}
      >
        {playing ? (
          <PauseIcon weight="fill" aria-hidden />
        ) : (
          <PlayIcon weight="fill" aria-hidden />
        )}
      </Button>
      <Slider
        dir="ltr"
        min={0}
        max={Math.max(duration, 0.1)}
        step={0.1}
        value={current}
        haptic={false}
        aria-label={t("features.studio.timeline.time")}
        className="min-w-0 flex-1 px-2"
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
      <Button
        size="icon-sm"
        variant={timelineOpen ? "tinted" : "ghost"}
        shape="pill"
        className="shrink-0"
        aria-label={t("features.studio.timeline.toggle")}
        aria-pressed={timelineOpen}
        onClick={onToggleTimeline}
      >
        <FilmStripIcon aria-hidden />
      </Button>
    </div>
  );
}
