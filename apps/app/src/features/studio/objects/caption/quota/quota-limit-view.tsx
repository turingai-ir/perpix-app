import { useEffect, useState } from "react";
import { ClockIcon, HourglassIcon } from "@animateicons/react/lucide";

import { Progress } from "@perpix/ui/components/progress";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { formatClock, formatCount } from "./quota-format";
import { isSameDay, timeUntil, type TranscriptQuota } from "./transcript-quota";

const TICK_MS = 30_000;

/** The time now, moved on while a user waits at the limit, so "in 3 hours" stays true on a panel left open. */
function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, []);
  return now;
}

/** What is left of a wait, in the user's words: "3 hours and 20 minutes", "40 minutes". */
function useWaitText(resetsAt: string, now: number): string {
  const { t } = useAppTranslate();
  const { hours, minutes } = timeUntil(resetsAt, now);
  const params = { hours: formatCount(hours), minutes: formatCount(minutes) };
  if (hours === 0) return t("features.studio.caption.quota.minutes", params);
  if (minutes === 0) return t("features.studio.caption.quota.hours", params);
  return t("features.studio.caption.quota.hoursMinutes", params);
}

function ReachedBody({
  quota,
  resetsAt,
}: {
  quota: TranscriptQuota;
  resetsAt: string;
}) {
  const { t } = useAppTranslate();
  const now = useNow();
  const wait = useWaitText(resetsAt, now);
  const when = t(
    isSameDay(resetsAt, now)
      ? "features.studio.caption.quota.resetsToday"
      : "features.studio.caption.quota.resetsTomorrow",
    { time: formatClock(resetsAt) },
  );

  return (
    <>
      <Typography variant="subhead" tone="muted" className="text-balance">
        {t("features.studio.caption.quota.reachedBody", {
          limit: formatCount(quota.daily_limit ?? 0),
        })}
      </Typography>
      <Progress aria-hidden size="xs" variant="warning" value={100} />
      <div className="flex items-center gap-2 rounded-card bg-muted/50 px-inset py-2.5">
        <HourglassIcon className="size-4 shrink-0 text-warning" aria-hidden />
        <Typography variant="subhead" className="min-w-0">
          {t("features.studio.caption.quota.reachedWhen", { when, wait })}
        </Typography>
      </div>
      <Typography variant="footnote" tone="muted">
        {t("features.studio.caption.quota.reachedKeep")}
      </Typography>
    </>
  );
}

interface QuotaLimitViewProps {
  quota: TranscriptQuota;
  /** `none`: the plan has no subtitles at all, so there is nothing to wait for. */
  kind: "reached" | "none";
}

/**
 * What the panel shows instead of its options once no subtitle can be made: why, when it frees up, and that
 * nothing already made is lost. The user is told before spending an upload, not turned away after it.
 */
export function QuotaLimitView({ quota, kind }: QuotaLimitViewProps) {
  const { t } = useAppTranslate();
  const waits = kind === "reached" && quota.resets_at !== null;

  return (
    <output className="flex flex-col gap-block rounded-card border border-border/50 p-inset">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-warning/10">
          <ClockIcon className="size-5 text-warning" aria-hidden />
        </span>
        <Typography variant="headline" className="text-balance">
          {t(
            kind === "none"
              ? "features.studio.caption.quota.noneTitle"
              : "features.studio.caption.quota.reachedTitle",
          )}
        </Typography>
      </div>
      {waits && quota.resets_at ? (
        <ReachedBody quota={quota} resetsAt={quota.resets_at} />
      ) : (
        <Typography variant="subhead" tone="muted" className="text-balance">
          {t(
            kind === "none"
              ? "features.studio.caption.quota.noneBody"
              : "features.studio.caption.quota.reachedBody",
            { limit: formatCount(quota.daily_limit ?? 0) },
          )}
        </Typography>
      )}
    </output>
  );
}
