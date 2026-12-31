import { Link } from "react-router";
import { listLink } from "../../../utils/list-link";

import { useAppTranslate } from "@/hooks";
import type { components } from "@/services/api/api";

type Bucket = components["schemas"]["ReportBucket"];
type LlmUsage = components["schemas"]["UsageReport"];
type TranscriptReport = components["schemas"]["TranscriptReport"];

const faNumber = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);
const faPercent = (part: number, total: number) =>
  total > 0 ? `${faNumber(Math.round((part / total) * 1000) / 10)}٪` : "—";

interface FunnelSnapshotProps {
  range: { created_from: string; created_to: string };
  usersCount: number;
  usersLoading: boolean;
  usersError: boolean;
  paymentsCount: number;
  paymentsLoading: boolean;
  paymentsError: boolean;
  paymentStatuses: readonly Bucket[];
  paymentStatusesLoading: boolean;
  paymentStatusesError: boolean;
  planBreakdown: readonly Bucket[];
  llmUsage?: LlmUsage;
  llmUsageLoading: boolean;
  llmUsageError: boolean;
  transcriptReport?: TranscriptReport;
  transcriptReportLoading: boolean;
  transcriptReportError: boolean;
}

export function FunnelSnapshot({
  range,
  usersCount,
  usersLoading,
  usersError,
  paymentsCount,
  paymentsLoading,
  paymentsError,
  paymentStatuses,
  paymentStatusesLoading,
  paymentStatusesError,
  planBreakdown,
  llmUsage,
  llmUsageLoading,
  llmUsageError,
  transcriptReport,
  transcriptReportLoading,
  transcriptReportError,
}: FunnelSnapshotProps) {
  const { t } = useAppTranslate();
  const succeeded = paymentStatuses.find((item) => item.key === "SUCCEEDED");
  const succeededCount = succeeded?.count ?? 0;
  const succeededToman = Math.round((succeeded?.amount_irr ?? 0) / 10);
  const failedCount = paymentStatuses
    .filter((item) => item.key === "FAILED")
    .reduce((sum, item) => sum + item.count, 0);
  const pendingCount = paymentStatuses
    .filter((item) => item.key === "PENDING" || item.key === "PROCESSING")
    .reduce((sum, item) => sum + item.count, 0);
  const llmRequests =
    llmUsage?.models.reduce((sum, model) => sum + model.requests, 0) ?? 0;
  const llmUsd =
    (llmUsage?.models.reduce((sum, model) => sum + model.charged_usdmicro, 0) ??
      0) / 1_000_000;

  const displayCount = (loading: boolean, error: boolean, value: number) => {
    if (loading) return "…";
    if (error) return "—";
    return faNumber(value);
  };

  return (
    <section
      aria-labelledby="funnel-snapshot-title"
      className="space-y-4 rounded-card glass-flat p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2
            id="funnel-snapshot-title"
            className="text-headline font-semibold"
          >
            {t("overview.funnel.title")}
          </h2>
          <p className="mt-1 text-footnote text-muted-foreground">
            {t("overview.funnel.subtitle")}
          </p>
        </div>
        <Link
          to={listLink("/finance/payments", range)}
          className="text-footnote font-medium text-primary underline-offset-4 hover:underline"
        >
          {t("overview.funnel.viewPayments")}
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-control border border-border/70 bg-muted/20 p-4">
          <p className="text-footnote text-muted-foreground">
            {t("overview.funnel.signups")}
          </p>
          <p className="mt-2 text-title-2 font-bold tabular-nums">
            {displayCount(usersLoading, usersError, usersCount)}
          </p>
        </div>

        <div className="rounded-control border border-border/70 bg-muted/20 p-4">
          <p className="text-footnote text-muted-foreground">
            {t("overview.funnel.intents")}
          </p>
          <p className="mt-2 text-title-2 font-bold tabular-nums">
            {displayCount(paymentsLoading, paymentsError, paymentsCount)}
          </p>
          <p className="mt-1 text-footnote text-muted-foreground tabular-nums">
            {t("overview.funnel.ofSignups", {
              rate: faPercent(paymentsCount, usersCount),
            })}
          </p>
        </div>

        <div className="rounded-control border border-success/30 bg-success/10 p-4">
          <p className="text-footnote text-muted-foreground">
            {t("overview.funnel.succeeded")}
          </p>
          <p className="mt-2 text-title-2 font-bold tabular-nums">
            {displayCount(
              paymentStatusesLoading,
              paymentStatusesError,
              succeededCount,
            )}
          </p>
          <p className="mt-1 text-footnote text-muted-foreground tabular-nums">
            {t("overview.funnel.succeededMeta", {
              rate: faPercent(succeededCount, paymentsCount),
              toman: faNumber(succeededToman),
            })}
          </p>
        </div>

        <Link
          to="/ai/llm-usage"
          className="rounded-control border border-border/70 bg-muted/20 p-4 transition-colors hover:border-primary/40"
        >
          <p className="text-footnote text-muted-foreground">
            {t("overview.funnel.llmRequests")}
          </p>
          <p className="mt-2 text-title-2 font-bold tabular-nums">
            {displayCount(llmUsageLoading, llmUsageError, llmRequests)}
          </p>
          <p
            className="mt-1 text-footnote text-muted-foreground tabular-nums"
            dir="ltr"
          >
            {llmUsageError || llmUsageLoading ? "—" : `$${llmUsd.toFixed(2)}`}
          </p>
        </Link>

        <div className="rounded-control border border-border/70 bg-muted/20 p-4">
          <p className="text-footnote text-muted-foreground">
            {t("overview.funnel.subtitles")}
          </p>
          <p className="mt-2 text-title-2 font-bold tabular-nums">
            {displayCount(
              transcriptReportLoading,
              transcriptReportError,
              transcriptReport?.total ?? 0,
            )}
          </p>
          <p className="mt-1 text-footnote text-muted-foreground tabular-nums">
            {transcriptReportError || transcriptReportLoading
              ? "—"
              : t("overview.funnel.subtitlesMeta", {
                  completed: faNumber(transcriptReport?.completed ?? 0),
                  failed: faNumber(transcriptReport?.failed ?? 0),
                  users: faNumber(transcriptReport?.unique_users ?? 0),
                })}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/60 pt-3 text-footnote text-muted-foreground">
        <Link
          to={listLink("/finance/payments", {
            financial_status: "FAILED",
            ...range,
          })}
          className="tabular-nums underline underline-offset-4 focus-ring"
        >
          {t("overview.funnel.failed", { count: faNumber(failedCount) })}
        </Link>
        <span className="tabular-nums">
          {t("overview.funnel.pending", { count: faNumber(pendingCount) })}
        </span>
        {planBreakdown.length > 0 ? (
          <span className="flex flex-wrap items-center gap-2">
            <span>{t("overview.funnel.topPlans")}</span>
            {planBreakdown.slice(0, 4).map((plan) => (
              <span
                key={plan.key}
                className="rounded-full bg-muted px-3 py-1 text-foreground tabular-nums"
              >
                {plan.key}: {faNumber(plan.count)}
              </span>
            ))}
          </span>
        ) : null}
      </div>
    </section>
  );
}
