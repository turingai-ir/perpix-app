import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/hooks";
import { actionsOf } from "../model/jobs";
import type { BackgroundJob } from "../services/jobs-api";

const badges: Record<string, "destructive" | "success" | "subtle" | "outline"> =
  { discarded: "destructive", retryable: "destructive", completed: "success" };

const time = (value: string) => new Date(value).toLocaleString("fa-IR");

interface JobCardProps {
  job: BackgroundJob;
  isBusy: boolean;
  onRetry: () => void;
  onCancel: () => void;
}

export function JobCard({ job, isBusy, onRetry, onCancel }: JobCardProps) {
  const { t } = useAppTranslate();
  const actions = actionsOf(job.state);
  const failures = Object.values(job.failures ?? {});
  const hasFailed = failures.length > 0;
  return (
    <li className="space-y-2 rounded-card glass-flat p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge size="sm" variant={badges[job.state] ?? "subtle"}>
          {t(`backgroundJobs.states.${job.state}`)}
        </Badge>
        <span className="text-body font-bold">
          {t(`backgroundJobs.kinds.${job.kind}`, { defaultValue: job.kind })}
        </span>
        <span className="text-footnote text-muted-foreground" dir="ltr">
          #{job.id} · {job.queue}
        </span>
        <div className="ms-auto flex gap-2">
          {actions.retry && (
            <Button
              size="sm"
              variant="tinted"
              disabled={isBusy}
              onClick={onRetry}
            >
              {t("backgroundJobs.runAgain")}
            </Button>
          )}
          {actions.cancel && (
            <Button
              size="sm"
              variant="outline"
              disabled={isBusy}
              onClick={onCancel}
            >
              {t("backgroundJobs.cancel")}
            </Button>
          )}
        </div>
      </div>
      <p className="text-footnote text-muted-foreground">
        {t("backgroundJobs.created")}: {time(job.created_at)} ·{" "}
        {t("backgroundJobs.attempts", {
          attempt: job.attempt,
          max: job.max_attempts,
        })}
        {job.state === "scheduled" || job.state === "retryable"
          ? ` · ${t("backgroundJobs.next")}: ${time(job.scheduled_at)}`
          : ""}
      </p>
      {Object.entries(job.refs ?? {}).map(([name, value]) => (
        <p key={name} className="font-mono text-footnote break-all" dir="ltr">
          {name}: {String(value)}
        </p>
      ))}
      {hasFailed && (
        <details>
          <summary className="cursor-pointer text-footnote text-destructive">
            {t("backgroundJobs.failures", { total: failures.length })}
          </summary>
          <ul className="mt-2 space-y-1">
            {failures.map((failure) => (
              <li
                key={`${failure.attempt}-${failure.at}`}
                className="rounded-control border p-2 text-footnote break-words"
              >
                <span className="text-muted-foreground">
                  {time(failure.at)}
                </span>
                <p className="font-mono" dir="ltr">
                  {failure.error}
                </p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </li>
  );
}
