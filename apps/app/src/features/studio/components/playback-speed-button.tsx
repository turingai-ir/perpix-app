import { Button } from "@perpix/ui/components/button";
import { cn } from "@perpix/ui/lib/utils";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import { usePlaybackRate, type Playhead } from "../hooks/use-playhead";
import { StudioTooltip } from "./studio-tooltip";

/** Compact pill button cycling playback speed through 1x -> 1.25x -> 0.75x. */
export function PlaybackSpeedButton({ playhead }: { playhead: Playhead }) {
  const { t } = useAppTranslate();
  const rate = usePlaybackRate(playhead);
  const speed = `${formatCount(rate)}×`;
  const tooltip = t("features.studio.dock.hints.playbackSpeed");

  return (
    <StudioTooltip content={tooltip}>
      <Button
        type="button"
        size="xs"
        variant="ghost"
        shape="pill"
        className={cn(
          "h-touch min-w-touch shrink-0 px-2 text-caption font-semibold tabular-nums",
          rate !== 1 && "selected-state",
        )}
        aria-label={`${t("features.studio.timeline.speed")}: ${speed}`}
        aria-description={tooltip}
        onClick={playhead.cycleRate}
      >
        <span dir="ltr">{speed}</span>
      </Button>
    </StudioTooltip>
  );
}
