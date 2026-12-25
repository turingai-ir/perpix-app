import { Typography } from "@perpix/ui/components/typography";
import { cn } from "@perpix/ui/lib/utils";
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
  className,
}: {
  playhead: Playhead;
  duration: number;
  className?: string;
}) {
  const { t } = useAppTranslate();
  const tenths = usePlayheadTenths(playhead);

  return (
    <Typography
      render={<output />}
      variant="footnote"
      numeric
      aria-label={t("features.studio.timeline.time")}
      className={cn("min-w-0 flex-1 truncate ps-1", className)}
      dir="ltr"
    >
      {formatTime(tenths / 10)}
      {/* On the narrowest phones the slider needs the room more than the length does. */}
      <span className="max-[22rem]:hidden"> / {formatTime(duration)}</span>
    </Typography>
  );
}
