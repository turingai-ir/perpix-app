import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatLength } from "@/shared/utils/persian-format";
import type { minutesShortfall, TranscriptQuota } from "./transcript-quota";

interface MinutesNoticeProps {
  quota: TranscriptQuota;
  shortfall: ReturnType<typeof minutesShortfall>;
  onUpgrade?: () => void;
}

/**
 * What is left of the plan's minutes. When the chosen video does not fit, it says whether they are used up or only
 * too few, and offers a larger plan.
 */
export function MinutesNotice({
  quota,
  shortfall,
  onUpgrade,
}: MinutesNoticeProps) {
  const { t } = useAppTranslate();
  if (shortfall) {
    const kind = shortfall.remaining === 0 ? "Reached" : "Short";
    return (
      <div className="flex flex-col items-start gap-2">
        <Typography variant="footnote" tone="warning" role="alert">
          {t(
            `features.studio.caption.quota.${shortfall.period}Minutes${kind}`,
            { left: formatLength(shortfall.remaining) },
          )}
        </Typography>
        {onUpgrade ? (
          <Button size="sm" variant="tinted" onClick={onUpgrade}>
            {t("features.studio.caption.quota.upgrade")}
          </Button>
        ) : null}
      </div>
    );
  }
  const windows = [
    ["daily", quota.daily_seconds_remaining],
    ["monthly", quota.monthly_seconds_remaining],
  ] as const;
  return windows.map(([period, remaining]) =>
    remaining === null ? null : (
      <Typography key={period} variant="footnote" tone="muted">
        {t(`features.studio.caption.quota.${period}MinutesLeft`, {
          left: formatLength(remaining),
        })}
      </Typography>
    ),
  );
}
