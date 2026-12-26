import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatLength } from "@/shared/utils/persian-format";
import { MinutesNotice } from "./minutes-notice";
import { QuotaLimitView } from "./quota-limit-view";
import { QuotaNotice } from "./quota-notice";
import {
  exceedsMaxDuration,
  minutesShortfall,
  type TranscriptQuota,
} from "./transcript-quota";

interface QuotaStatusProps {
  quota: TranscriptQuota;
  /** How long the video's file is, in seconds; 0 while that is not known. */
  seconds: number;
  /** Left out where nothing is sold. */
  onUpgrade?: () => void;
}

/** Where the user stands against their plan for one video: what is left, or why it cannot be captioned now. */
export function QuotaStatus({ quota, seconds, onUpgrade }: QuotaStatusProps) {
  const { t } = useAppTranslate();
  const { status, max_duration_seconds: max } = quota;
  if (status === "REACHED")
    return <QuotaLimitView quota={quota} onUpgrade={onUpgrade} />;

  return (
    <>
      {max !== null && exceedsMaxDuration(seconds, max) ? (
        <Typography variant="footnote" tone="warning" role="alert">
          {t("features.studio.caption.quota.tooLong", {
            max: formatLength(max),
          })}
        </Typography>
      ) : (
        <MinutesNotice
          quota={quota}
          shortfall={minutesShortfall(seconds, quota)}
          onUpgrade={onUpgrade}
        />
      )}
      <QuotaNotice quota={quota} status={status} onUpgrade={onUpgrade} />
    </>
  );
}
