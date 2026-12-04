import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { usePlayheadTenths, type Playhead } from "../hooks/use-playhead";
import { formatTime } from "../model/timeline";

/**
 * The time as text. It is a component of its own so that the ten renders a second while playing are this one
 * line of text, and not the panel with its timeline.
 */
export function TimeReadout({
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
