import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import { usePlaybackRate, type Playhead } from "../hooks/use-playhead";

/** Compact pill button cycling playback speed through 1x -> 1.25x -> 0.75x. */
export function PlaybackSpeedButton({ playhead }: { playhead: Playhead }) {
  const { t } = useAppTranslate();
  const rate = usePlaybackRate(playhead);
  const speed = `${formatCount(rate)}×`;

  return (
    <Button
      type="button"
      size="xs"
      variant={rate === 1 ? "ghost" : "tinted"}
      shape="pill"
      className="h-touch min-w-touch shrink-0 px-2 text-caption font-semibold tabular-nums"
      aria-label={`${t("features.studio.timeline.speed")}: ${speed}`}
      title={t("features.studio.timeline.speed")}
      onClick={playhead.cycleRate}
    >
      <span dir="ltr">{speed}</span>
    </Button>
  );
}
