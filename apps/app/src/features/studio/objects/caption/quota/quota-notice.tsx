import { Button } from "@perpix/ui/components/button";
import { Progress } from "@perpix/ui/components/progress";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatCount } from "@/shared/utils/persian-format";
import type { QuotaStatus, TranscriptQuota } from "./transcript-quota";

interface QuotaNoticeProps {
  quota: TranscriptQuota;
  status: Extract<QuotaStatus, "OK" | "LOW" | "LAST">;
  onUpgrade?: () => void;
}

/**
 * "3 of 20 today", shown before the user asks so a limit never comes as a surprise. It turns to a warning as the
 * end gets near, in words and not in colour alone, and on the last one says what counts so it is not wasted.
 */
export function QuotaNotice({ quota, status, onUpgrade }: QuotaNoticeProps) {
  const { t } = useAppTranslate();
  // A plan with no daily limit has nothing to count down, so nothing is shown.
  if (quota.daily_limit === null || quota.remaining === null) return null;
  const params = {
    used: formatCount(quota.used_today),
    limit: formatCount(quota.daily_limit),
    remaining: formatCount(quota.remaining),
  };
  const warn = status !== "OK";
  const headline =
    status === "OK"
      ? t("features.studio.caption.quota.usage", params)
      : t(`features.studio.caption.quota.${status.toLowerCase()}`, params);

  return (
    <div className="flex flex-col gap-2 rounded-card glass-flat px-inset py-2.5">
      <div className="flex items-baseline justify-between gap-group">
        <Typography
          variant="footnote"
          weight={warn ? "medium" : "normal"}
          tone={warn ? "warning" : "muted"}
        >
          {headline}
        </Typography>
        {warn ? (
          <Typography variant="caption" tone="muted" className="shrink-0">
            {t("features.studio.caption.quota.usage", params)}
          </Typography>
        ) : null}
      </div>
      <Progress
        aria-hidden
        size="sm"
        variant={warn ? "warning" : "tinted"}
        value={(quota.used_today / quota.daily_limit) * 100}
      />
      {status === "LAST" ? (
        <Typography variant="caption" tone="muted">
          {t("features.studio.caption.quota.lastHint")}
        </Typography>
      ) : null}
      {onUpgrade ? (
        <Button
          variant="tinted"
          size="sm"
          className="self-start"
          onClick={onUpgrade}
        >
          {t("features.studio.caption.quota.unlockMore")}
        </Button>
      ) : null}
    </div>
  );
}
