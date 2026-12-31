import { useState } from "react";
import { Alert, AlertDescription } from "@perpix/ui/components/alert";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { useAppTranslate } from "@/hooks";
import { useScheduleActions, useSchedules } from "../hooks/use-schedules";
import { splitSeconds, tehranTime } from "../model/schedules";
import type { JobSchedule } from "../services/schedules-api";
import { ScheduleDialog } from "./schedule-dialog";

export function ScheduleList() {
  const { t } = useAppTranslate();
  const schedules = useSchedules();
  const { save, reset, run } = useScheduleActions();
  const [editing, setEditing] = useState<JobSchedule>();
  const kindName = (kind: string) =>
    t(`backgroundJobs.kinds.${kind}`, { defaultValue: kind });
  const number = (value: number) => value.toLocaleString("fa-IR");

  const when = (schedule: JobSchedule) => {
    const { amount, unit } = splitSeconds(schedule.every_seconds);
    const period = t("backgroundJobs.schedules.every", {
      amount: number(amount),
      unit: t(`backgroundJobs.schedules.units.${unit}`),
    });
    if (!schedule.by_clock) return period;
    if (schedule.every_seconds === 86_400) {
      return t("backgroundJobs.schedules.dailyAt", {
        time: tehranTime(schedule.at_seconds).replace(/\d/g, (digit) =>
          number(Number(digit)),
        ),
      });
    }
    return t("backgroundJobs.schedules.afterEach", {
      period,
      minutes: number(Math.floor(schedule.at_seconds / 60)),
    });
  };

  if (schedules.isPending) {
    return (
      <output
        aria-label={t("backgroundJobs.schedules.loading")}
        className="block space-y-3"
      >
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </output>
    );
  }
  if (schedules.isError) {
    return (
      <Alert variant="destructive" role="alert">
        <AlertDescription className="flex items-center justify-between gap-4">
          {t("backgroundJobs.schedules.loadError")}
          <Button variant="tinted" onClick={() => void schedules.refetch()}>
            {t("backgroundJobs.reload")}
          </Button>
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <>
      <ul className="space-y-3">
        {schedules.data.map((schedule) => (
          <li
            key={schedule.kind}
            className="flex flex-wrap items-center gap-2 rounded-card glass-flat p-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-body font-bold">
                  {kindName(schedule.kind)}
                </span>
                {!schedule.enabled && (
                  <Badge size="sm" variant="destructive">
                    {t("backgroundJobs.schedules.offBadge")}
                  </Badge>
                )}
                {schedule.changed && (
                  <Badge size="sm" variant="outline">
                    {t("backgroundJobs.schedules.changed")}
                  </Badge>
                )}
              </div>
              <p className="text-footnote text-muted-foreground">
                {when(schedule)}
                {schedule.next_at
                  ? ` · ${t("backgroundJobs.schedules.nextRun")}: ${new Date(schedule.next_at).toLocaleString("fa-IR")}`
                  : ""}
              </p>
            </div>
            <div className="ms-auto flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="tinted"
                disabled={run.isPending}
                onClick={() => run.mutate(schedule.kind)}
              >
                {t("backgroundJobs.schedules.runNow")}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setEditing(schedule)}
              >
                {t("backgroundJobs.schedules.edit")}
              </Button>
              {schedule.changed && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={reset.isPending}
                  onClick={() => reset.mutate(schedule.kind)}
                >
                  {t("backgroundJobs.schedules.reset")}
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {editing && (
        <ScheduleDialog
          schedule={editing}
          name={kindName(editing.kind)}
          isSaving={save.isPending}
          onClose={() => setEditing(undefined)}
          onSave={(plan) =>
            save.mutate(
              { kind: editing.kind, plan },
              { onSuccess: () => setEditing(undefined) },
            )
          }
        />
      )}
    </>
  );
}
