import { QuotaLimitView } from "./quota-limit-view";
import { QuotaNotice } from "./quota-notice";
import { useTranscriptQuota } from "./use-transcript-quota";

/** How much of today's captions is used, for the account page; nothing while unknown or without a daily limit. */
export function TodayQuota() {
  const { quota } = useTranscriptQuota(true);
  if (!quota) return null;
  if (quota.status === "REACHED") return <QuotaLimitView quota={quota} />;
  return <QuotaNotice quota={quota} status={quota.status} />;
}
